import type { ClientProperties } from '@core/clientProperties';
import type { Endpoints } from '@core/endpoints';
import type { AppDispatcher } from '@core/events';
import { ALL_CAPABILITIES } from './capabilities';
import { AUTHENTICATION_FAILED, endsSession, isFatal } from './closeCodes';
import { createConnection, type Connection } from './createConnection';
import { normalizeEvent } from './normalize';
import { Opcode, type GatewayPayload } from './opcodes';

const FIRST_RETRY = 1000;
const LONGEST_RETRY = 60_000;

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface GatewayOptions {
  endpoints: Endpoints;
  getProperties: () => ClientProperties;
  dispatcher: AppDispatcher;

  /** Discord doesn't accept the token anymore. */
  onInvalidToken: () => void;
}

interface Session {
  id: string;
  resumeUrl: string;
}

export const createGateway = ({ endpoints, getProperties, dispatcher, onInvalidToken }: GatewayOptions) => {
  let token: string | null = null;
  let connection: Connection | null = null;
  let session: Session | null = null;
  let sequence: number | null = null;
  let retries = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;

  const setState = (state: ConnectionState) => dispatcher.dispatch('CONNECTION_STATE_CHANGE', { state });

  const forgetSession = () => {
    session = null;
    sequence = null;
  };

  const identify = () => {
    connection?.send(Opcode.Identify, {
      token,
      capabilities: ALL_CAPABILITIES,
      properties: { ...getProperties(), is_fast_connect: false, gateway_connect_reasons: 'AppSkeleton' },
      presence: { status: 'unknown', since: 0, activities: [], afk: false },
      compress: false,
      client_state: { guild_versions: {} },
    });
  };

  const resume = ({ id }: Session) => {
    connection?.send(Opcode.Resume, { token, session_id: id, seq: sequence });
  };

  const handleDispatch = ({ t: name, s, d: data }: GatewayPayload) => {
    sequence = s ?? sequence;

    if (name === 'READY') {
      const { session_id: id, resume_gateway_url: resumeUrl } = data as Record<string, string>;

      session = { id, resumeUrl };
    }

    if (name) {
      normalizeEvent(dispatcher, name, data);
    }

    if (name === 'READY' || name === 'RESUMED') {
      retries = 0;
      setState('connected');
    }
  };

  const open = () => {
    clearTimeout(retryTimer);
    connection?.close();

    connection = createConnection({
      url: session?.resumeUrl.replace(/\/$/, '') ?? endpoints.gateway,
      getSequence: () => sequence,
      onHello: () => (session ? resume(session) : identify()),
      onPayload: handlePayload,
      onClose: handleClose,
    });
  };

  const reconnect = (delay: number) => {
    setState('reconnecting');
    clearTimeout(retryTimer);
    retryTimer = setTimeout(open, delay);
  };

  const handlePayload = (payload: GatewayPayload) => {
    switch (payload.op) {
      case Opcode.Dispatch:
        handleDispatch(payload);

        break;

      case Opcode.Reconnect:
        connection?.close(4000);
        reconnect(0);

        break;

      case Opcode.InvalidSession:
        if (payload.d !== true) {
          forgetSession();
        }

        connection?.close(4000);

        // Discord asks for a random wait of 1 to 5 seconds.
        reconnect(1000 + Math.random() * 4000);

        break;
    }
  };

  const handleClose = (code: number) => {
    connection = null;

    if (code === AUTHENTICATION_FAILED) {
      onInvalidToken();

      return;
    }

    if (isFatal(code)) {
      setState('disconnected');

      return;
    }

    if (endsSession(code)) {
      forgetSession();
    }

    const delay = Math.min(FIRST_RETRY * 2 ** retries, LONGEST_RETRY);

    retries += 1;
    reconnect(delay * (0.5 + Math.random() / 2));
  };

  // Don't wait for the next try when the network comes back.
  globalThis.addEventListener?.('online', () => {
    if (token && !connection) {
      open();
    }
  });

  return {
    connect: (nextToken: string) => {
      token = nextToken;
      retries = 0;
      forgetSession();
      setState('connecting');
      open();
    },

    disconnect: () => {
      token = null;
      clearTimeout(retryTimer);
      connection?.close();
      connection = null;
      forgetSession();
      setState('disconnected');
    },

    /** Dropped when there's no connection. */
    send: (op: number, data: unknown) => connection?.send(op, data),
  };
};

export type Gateway = ReturnType<typeof createGateway>;
