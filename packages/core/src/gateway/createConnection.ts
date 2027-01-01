import { CloseCode, Opcode, SECOND } from '@core/constants';
import { createHeartbeat } from './createHeartbeat';
import { createInflater } from './createInflater';
import type { OpenedSocket } from './openEarlyConnection';
import { openSocket } from './openSocket';
import type { GatewayPayload } from './types';

/** How long Discord has to say hello. */
const HELLO_TIMEOUT = 30 * SECOND;

/** Goes with heartbeats, so Discord knows which connections matter most when it's busy. */
export interface QosPayload {
  ver: number;
  active: boolean;
  reasons: string[];
}

interface ConnectionOptions {
  /** From `getSocketUrl`. */
  url: string;

  /** Takes this connection over, instead of opening one. */
  opened?: OpenedSocket | null;

  getSequence: () => number;
  getQos: () => QosPayload;

  /** Discord can get an identify or resume. Not called when the connection had its identify before. */
  onOpen: () => void;

  /** Discord answered a heartbeat. */
  onAcknowledge: () => void;

  /** Everything but the heartbeats. */
  onPayload: (payload: GatewayPayload) => void;

  /** Not called after `close`. */
  onClose: (code: number) => void;
}

/** One WebSocket with its compression and heartbeats. It doesn't know about sessions or reconnecting. */
export const createConnection = ({
  url,
  opened,
  getSequence,
  getQos,
  onOpen,
  onAcknowledge,
  onPayload,
  onClose,
}: ConnectionOptions) => {
  const socket = opened?.socket ?? openSocket(url);
  const inflate = createInflater();

  let heartbeat: ReturnType<typeof createHeartbeat> | undefined;
  let isClosed = false;

  const send = (op: number, data: unknown) => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ op, d: data }));
    }
  };

  const beat = () => send(Opcode.QosHeartbeat, { seq: getSequence(), qos: getQos() });

  const close = (code = 1000) => {
    isClosed = true;
    heartbeat?.stop();
    clearTimeout(helloTimer);
    socket.close(code);
  };

  /** Doesn't wait for the close event, which takes long when the network is gone. */
  const giveUp = () => {
    close(CloseCode.ConnectionLost);
    onClose(CloseCode.ConnectionLost);
  };

  const helloTimer = setTimeout(giveUp, HELLO_TIMEOUT);

  const handlePayload = (payload: GatewayPayload) => {
    switch (payload.op) {
      case Opcode.Hello: {
        const { heartbeat_interval: interval } = payload.d as { heartbeat_interval: number };

        clearTimeout(helloTimer);
        heartbeat = createHeartbeat({ interval, beat, onTimeout: giveUp });

        break;
      }

      case Opcode.HeartbeatAck:
        heartbeat?.acknowledge();
        onAcknowledge();

        break;

      case Opcode.Heartbeat:
        heartbeat?.beatNow();

        break;

      default:
        onPayload(payload);
    }

    heartbeat?.beatIfLate();
  };

  const handleMessage = ({ data }: MessageEvent<string | ArrayBuffer>) => {
    if (isClosed) {
      return;
    }

    const text = typeof data === 'string' ? data : inflate(data);

    if (text) {
      handlePayload(JSON.parse(text));
    }
  };

  socket.addEventListener('open', onOpen);
  socket.addEventListener('message', handleMessage);

  socket.addEventListener('close', ({ code }) => {
    if (isClosed) {
      return;
    }

    close();
    onClose(code);
  });

  return {
    send,
    close,

    /** Handles what arrived before the connection was taken over. Call it once, when everything is ready for that. */
    catchUp: () => opened?.messages.forEach(handleMessage),

    /** Closes the connection unless Discord answers in time. */
    check: (timeout: number) => heartbeat?.check(timeout),
  };
};

export type Connection = ReturnType<typeof createConnection>;
