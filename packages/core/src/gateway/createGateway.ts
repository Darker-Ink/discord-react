import type { ClientProperties } from '@core/clientProperties';
import { CloseCode, MINUTE, Opcode, SECOND } from '@core/constants';
import type { Endpoints } from '@core/endpoints';
import type { AppDispatcher } from '@core/events';
import { createBackoff } from '@core/lib';
import { createConnection, type Connection, type QosPayload } from './createConnection';
import { createEventQueue } from './createEventQueue';
import { createIdentify } from './createIdentify';
import { normalizeEvent } from './normalize';
import type { EarlyConnection } from './openEarlyConnection';
import { getSocketUrl } from './openSocket';
import type { GatewayPayload } from './types';

const RETRY_DELAYS = { first: SECOND, longest: MINUTE };

/** Then the session is thought to be the problem, and the next try starts a new one. */
const MAX_RETRIES_WITH_SESSION = 4;

/** Discord doesn't keep sessions for much longer without a heartbeat. */
const SESSION_LIFETIME = 3 * MINUTE;

/** How long the answer with a new token can take after the connection ended. */
const NEW_TOKEN_TIMEOUT = 3 * SECOND;

/** The version of the web client's heartbeat. */
const HEARTBEAT_VERSION = 32;

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface GatewayOptions {
  endpoints: Endpoints;
  getProperties: () => ClientProperties;
  dispatcher: AppDispatcher;

  /** What was opened while the app was loading. The first connection uses it when it's the right one. */
  getEarlyConnection?: () => EarlyConnection | undefined;

  /** Discord doesn't accept the token anymore. */
  onInvalidToken: () => void;
}

interface Session {
  id: string;
  resumeUrl: string | null;
}

export const createGateway = ({
  endpoints,
  getProperties,
  dispatcher,
  getEarlyConnection,
  onInvalidToken,
}: GatewayOptions) => {
  let token: string | null = null;

  /** What the connection was made with. It's the old one when Discord has just given out a new one. */
  let usedToken: string | null = null;

  let connection: Connection | null = null;
  let session: Session | null = null;
  let sequence = 0;
  let lastAcknowledged = 0;

  /** Discord took the identify or resume, so other things can be sent. */
  let isEstablished = false;

  const queue = createEventQueue();
  const backoff = createBackoff(RETRY_DELAYS);
  let refusedTimer: ReturnType<typeof setTimeout> | undefined;

  const setState = (state: ConnectionState, retryAt?: number) => {
    dispatcher.dispatch('CONNECTION_STATE_CHANGE', { state, retryAt });
  };

  const forgetSession = () => {
    session = null;
    sequence = 0;
  };

  const getQos = (): QosPayload => {
    const active = getProperties().client_app_state === 'focused';

    return { ver: HEARTBEAT_VERSION, active, reasons: active ? ['foregrounded'] : [] };
  };

  /** The early connection can only be taken once. */
  let hasConnected = false;

  const identify = () => {
    if (!token) {
      return;
    }

    forgetSession();
    usedToken = token;

    const properties = { ...getProperties(), is_fast_connect: false, gateway_connect_reasons: 'AppSkeleton' };

    connection?.send(Opcode.Identify, {
      ...createIdentify(token, properties),
      presence: { status: 'unknown', since: 0, activities: [], afk: false },
      compress: false,
    });
  };

  const resumeOrIdentify = () => {
    if (session && Date.now() - lastAcknowledged <= SESSION_LIFETIME) {
      usedToken = token;
      connection?.send(Opcode.Resume, { token, session_id: session.id, seq: sequence });
    } else {
      identify();
    }

    lastAcknowledged = Date.now();
  };

  const establish = () => {
    backoff.reset();
    isEstablished = true;
  };

  const handleDispatch = ({ t: name, d: data }: GatewayPayload) => {
    if (name === 'READY') {
      const { session_id: id, resume_gateway_url: resumeUrl } = data as Record<string, string>;

      session = { id, resumeUrl };
    }

    if (name === 'READY' || name === 'RESUMED') {
      establish();
    }

    if (name) {
      queue.add(name, () => normalizeEvent(dispatcher, name, data));
    }

    if (name === 'READY' || name === 'RESUMED') {
      setState('connected');
    }
  };

  const drop = (code?: number) => {
    isEstablished = false;
    backoff.cancel();
    clearTimeout(refusedTimer);
    connection?.close(code);
    connection = null;
  };

  const open = () => {
    drop(CloseCode.ConnectionLost);

    const url = getSocketUrl(session?.resumeUrl?.replace(/\/$/, '') ?? endpoints.gateway);
    const opened = hasConnected ? null : getEarlyConnection?.()?.take(url, token ?? '');

    hasConnected = true;

    if (opened?.isIdentified) {
      usedToken = token;
      lastAcknowledged = Date.now();
    }

    connection = createConnection({
      url,
      opened,
      getSequence: () => sequence,
      getQos,
      onOpen: resumeOrIdentify,

      onAcknowledge: () => {
        lastAcknowledged = Date.now();
      },

      onPayload: handlePayload,
      onClose: handleClose,
    });

    connection.catchUp();
  };

  const handlePayload = (payload: GatewayPayload) => {
    sequence = payload.s ?? sequence;

    switch (payload.op) {
      case Opcode.Dispatch:
        handleDispatch(payload);

        break;

      case Opcode.Reconnect:
        setState('reconnecting');
        open();

        break;

      case Opcode.InvalidSession:
        if (payload.d === true) {
          resumeOrIdentify();
        } else {
          identify();
        }

        break;
    }
  };

  /** A new password or two-factor method ends the connection, and replaces the token at about the same time. */
  const handleRefusedToken = () => {
    if (token && token !== usedToken) {
      backoff.reset();
      setState('reconnecting');
      open();
    } else {
      onInvalidToken();
    }
  };

  const handleClose = (code: number) => {
    const wasEstablished = isEstablished;

    drop();

    if (code === CloseCode.AuthenticationFailed) {
      forgetSession();
      refusedTimer = setTimeout(handleRefusedToken, wasEstablished ? NEW_TOKEN_TIMEOUT : 0);

      return;
    }

    // The server that kept the session may be what's down.
    if (session) {
      session.resumeUrl = null;
    }

    if (backoff.getFails() >= MAX_RETRIES_WITH_SESSION) {
      forgetSession();
    }

    setState('reconnecting', Date.now() + backoff.retry(open));
  };

  /** Connects right away when it was waiting for the next try. */
  const checkConnection = (timeout: number) => {
    if (isEstablished) {
      connection?.check(timeout);
    } else if (token && !connection) {
      backoff.reset();
      setState('reconnecting');
      open();
    }
  };

  // Discord gives new ones after some changes, like of the password. The next connection needs that.
  dispatcher.subscribe('LOGIN', ({ token: nextToken }) => {
    if (token) {
      token = nextToken;
    }
  });

  globalThis.addEventListener?.('online', () => checkConnection(5 * SECOND));

  globalThis.addEventListener?.('offline', () => {
    if (isEstablished) {
      connection?.check(15 * SECOND);
    }
  });

  return {
    connect: (nextToken: string) => {
      token = nextToken;
      backoff.reset();
      queue.clear();
      forgetSession();
      setState('connecting');
      open();
    },

    disconnect: () => {
      token = null;
      drop();
      queue.clear();
      forgetSession();
      setState('disconnected');
    },

    /** Like after the computer slept, when nobody told us that the network was gone. */
    checkConnection,

    /** Dropped while there's no session. What has to be sent again for a new one belongs in a `READY` listener. */
    send: (op: number, data: unknown) => {
      if (isEstablished) {
        connection?.send(op, data);
      }
    },
  };
};

export type Gateway = ReturnType<typeof createGateway>;
