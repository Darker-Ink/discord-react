import type { LogoutReason } from '@core/events';
import type { ConnectionState } from '@core/gateway';
import { createEventStore } from './createEventStore';

export interface SessionState {
  /** Null when nobody is logged in. */
  token: string | null;

  /** Discord's id for this connection. Another one comes after a longer break. */
  sessionId: string | null;

  connection: ConnectionState;

  /** When the next try to connect is. Null when there's nothing to wait for. */
  retryAt: number | null;

  /** There's data to show. Stays true while reconnecting. */
  isReady: boolean;

  /** Why nobody is logged in. Null when nobody was. */
  logoutReason: LogoutReason | null;
}

const LOGGED_OUT: SessionState = {
  token: null,
  sessionId: null,
  connection: 'disconnected',
  retryAt: null,
  isReady: false,
  logoutReason: null,
};

export const createSessionStore = createEventStore<SessionState>({
  initialState: LOGGED_OUT,
  handlers: {
    LOGIN: (_state, { token }) => ({ token, logoutReason: null }),
    READY: (_state, { sessionId }) => ({ isReady: true, sessionId }),
    CONNECTION_STATE_CHANGE: (_state, { state: connection, retryAt = null }) => ({ connection, retryAt }),
    LOGOUT: (_state, { reason }) => ({ ...LOGGED_OUT, logoutReason: reason }),
  },
});
