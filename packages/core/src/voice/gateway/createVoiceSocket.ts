import { MINUTE, SECOND, VOICE_GATEWAY_VERSION, VoiceCloseCode, VoiceOpcode } from '@core/constants';
import { createHeartbeat } from '@core/gateway/createHeartbeat';
import { createBackoff } from '@core/voice/createBackoff';
import { createBinaryMessage, parseBinaryMessage, type VoiceMessage } from './message';
import type { IdentifyPayload, VoiceIdentity } from './payloads';

/** How long the server has to say hello. */
const HELLO_TIMEOUT = 20 * SECOND;

/** The web client beats at least this often, because the time it takes is also a measure of the connection. */
const LONGEST_HEARTBEAT = 5 * SECOND;

/** The server forgets a session that was quiet for longer. */
const SESSION_LIFETIME = MINUTE;

const RETRY_DELAYS = { first: SECOND, longest: 5 * SECOND };

/** After this many, whoever uses the socket has to start over. */
const MAX_RETRIES = 3;

/** The session is gone, so there's nothing to resume. */
const FINAL_CODES: ReadonlySet<number> = new Set([
  VoiceCloseCode.AuthenticationFailed,
  VoiceCloseCode.InvalidSession,
  VoiceCloseCode.ServerNotFound,
  VoiceCloseCode.ServerCrashed,
  VoiceCloseCode.EncryptionRequired,
]);

interface VoiceSocketOptions {
  url: string;

  /** Time to identify. */
  onConnect: () => void;

  /** Everything but hellos and heartbeats. */
  onMessage: (message: VoiceMessage) => void;

  /** It won't come back by itself. Not called after `close`. */
  onLost: (code: number) => void;
}

/** The socket to a voice server. It resumes its session by itself after short breaks, and the sound goes on. */
export const createVoiceSocket = ({ url, onConnect, onMessage, onLost }: VoiceSocketOptions) => {
  const backoff = createBackoff(RETRY_DELAYS);

  let socket: WebSocket | null = null;
  let heartbeat: ReturnType<typeof createHeartbeat> | undefined;
  let helloTimer: ReturnType<typeof setTimeout> | undefined;

  let identity: VoiceIdentity | null = null;
  let sequence = -1;
  let lastAcknowledged: number | null = null;

  /** The server described the session, so it can be resumed. */
  let isResumable = false;

  const send = (op: number, data: unknown) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ op, d: data }));
    }
  };

  const sendBinary = (op: number, data: Uint8Array) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(createBinaryMessage(op, data));
    }
  };

  const drop = (code?: number) => {
    const old = socket;

    socket = null;
    heartbeat?.stop();
    heartbeat = undefined;
    clearTimeout(helloTimer);
    backoff.cancel();

    if (code !== undefined) {
      old?.close(code);
    }
  };

  const forgetSession = () => {
    identity = null;
    sequence = -1;
    lastAcknowledged = null;
    isResumable = false;
  };

  const giveUp = (code: number) => {
    drop(VoiceCloseCode.ConnectionLost);
    forgetSession();
    onLost(code);
  };

  const resume = () => {
    const now = Date.now();

    if (!identity || !isResumable || (lastAcknowledged !== null && now - lastAcknowledged > SESSION_LIFETIME)) {
      giveUp(VoiceCloseCode.CannotResume);

      return;
    }

    lastAcknowledged = now;
    send(VoiceOpcode.Resume, { ...identity, seq_ack: sequence });
  };

  const retry = () => backoff.retry(() => open(resume));

  const handleClose = (code: number) => {
    drop();

    if (FINAL_CODES.has(code) || backoff.getFails() > MAX_RETRIES) {
      giveUp(code);
    } else {
      retry();
    }
  };

  const handleTimeout = () => {
    drop(VoiceCloseCode.ConnectionLost);
    retry();
  };

  const handleHello = (interval: number) => {
    clearTimeout(helloTimer);
    heartbeat?.stop();

    heartbeat = createHeartbeat({
      interval: Math.min(interval, LONGEST_HEARTBEAT),
      beat: () => send(VoiceOpcode.Heartbeat, { t: Date.now(), seq_ack: sequence }),
      onTimeout: handleTimeout,
    });
  };

  const handleMessage = (message: VoiceMessage) => {
    sequence = message.seq ?? sequence;

    switch (message.op) {
      case VoiceOpcode.Hello:
        handleHello((message.d as { heartbeat_interval: number }).heartbeat_interval);

        break;

      case VoiceOpcode.Heartbeat:
        heartbeat?.beatNow();

        break;

      case VoiceOpcode.HeartbeatAck:
        lastAcknowledged = Date.now();
        heartbeat?.acknowledge();

        break;

      case VoiceOpcode.Resumed:
        backoff.reset();

        break;

      case VoiceOpcode.Ready:
        backoff.reset();
        onMessage(message);

        break;

      case VoiceOpcode.SessionDescription:
        isResumable = true;
        onMessage(message);

        break;

      default:
        onMessage(message);
    }

    heartbeat?.beatIfLate();
  };

  const open = (onOpen: () => void) => {
    drop(VoiceCloseCode.ConnectionLost);

    const current = new WebSocket(`${url}?v=${VOICE_GATEWAY_VERSION}`);

    /** Whether it wasn't replaced or closed since. */
    const isCurrent = () => socket === current;

    socket = current;
    current.binaryType = 'arraybuffer';
    helloTimer = setTimeout(handleTimeout, HELLO_TIMEOUT);

    current.addEventListener('open', () => {
      if (isCurrent()) {
        onOpen();
      }
    });

    current.addEventListener('message', ({ data }: MessageEvent<string | ArrayBuffer>) => {
      if (!isCurrent()) {
        return;
      }

      const message = typeof data === 'string' ? (JSON.parse(data) as VoiceMessage) : parseBinaryMessage(data);

      if (message) {
        handleMessage(message);
      } else {
        giveUp(VoiceCloseCode.InvalidEncryptionMessage);
      }
    });

    current.addEventListener('close', ({ code }) => {
      if (isCurrent()) {
        handleClose(code);
      }
    });
  };

  return {
    send,
    sendBinary,

    connect: () => open(onConnect),

    identify: (payload: IdentifyPayload) => {
      const { server_id, channel_id, session_id, token } = payload;

      identity = { server_id, channel_id, session_id, token };
      send(VoiceOpcode.Identify, payload);
    },

    /** Ends the session. Nothing is called after it. */
    close: (code: number = VoiceCloseCode.ConnectionLost) => {
      drop(code);
      forgetSession();
    },

    /** Closes the socket unless the server answers in time, or retries now if it's waiting to. */
    check: (timeout: number) => {
      if (socket) {
        heartbeat?.check(timeout);
      } else if (backoff.getFails() > 0) {
        backoff.reset();
        open(resume);
      }
    },
  };
};

export type VoiceSocket = ReturnType<typeof createVoiceSocket>;
