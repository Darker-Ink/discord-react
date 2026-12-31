import { API_VERSION } from '@core/endpoints';
import { CONNECTION_LOST } from './closeCodes';
import { createHeartbeat } from './createHeartbeat';
import { createInflater } from './createInflater';
import { Opcode, type GatewayPayload } from './opcodes';

interface ConnectionOptions {
  url: string;

  /** Sent with heartbeats. */
  getSequence: () => number | null;

  /** Discord is ready for an identify or resume. */
  onHello: () => void;

  /** Everything but the heartbeats. */
  onPayload: (payload: GatewayPayload) => void;

  /** Not called after `close`. */
  onClose: (code: number) => void;
}

/** One WebSocket with its compression and heartbeats. It doesn't know about sessions or reconnecting. */
export const createConnection = ({ url, getSequence, onHello, onPayload, onClose }: ConnectionOptions) => {
  const socket = new WebSocket(`${url}/?v=${API_VERSION}&encoding=json&compress=zlib-stream`);
  const inflate = createInflater();

  let heartbeat: ReturnType<typeof createHeartbeat> | undefined;
  let isClosed = false;

  socket.binaryType = 'arraybuffer';

  const send = (op: number, data: unknown) => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ op, d: data }));
    }
  };

  const beat = () => send(Opcode.Heartbeat, getSequence());

  const close = (code = 1000) => {
    isClosed = true;
    heartbeat?.stop();
    socket.close(code);
  };

  /** Doesn't wait for the close event, which takes long when the network is gone. */
  const giveUp = () => {
    close(CONNECTION_LOST);
    onClose(CONNECTION_LOST);
  };

  const handlePayload = (payload: GatewayPayload) => {
    switch (payload.op) {
      case Opcode.Hello: {
        const { heartbeat_interval: interval } = payload.d as { heartbeat_interval: number };

        heartbeat = createHeartbeat({ interval, beat, onTimeout: giveUp });
        onHello();

        break;
      }

      case Opcode.HeartbeatAck:
        heartbeat?.acknowledge();

        break;

      case Opcode.Heartbeat:
        beat();

        break;

      default:
        onPayload(payload);
    }
  };

  socket.addEventListener('message', ({ data }: MessageEvent<string | ArrayBuffer>) => {
    if (isClosed) {
      return;
    }

    const text = typeof data === 'string' ? data : inflate(data);

    if (text) {
      handlePayload(JSON.parse(text));
    }
  });

  socket.addEventListener('close', ({ code }) => {
    if (isClosed) {
      return;
    }

    close();
    onClose(code);
  });

  return { send, close };
};

export type Connection = ReturnType<typeof createConnection>;
