import type { LogoutReason } from '@core/events';
import type { ConnectionState } from '@core/gateway';
import { createEventStore } from './createEventStore';

export interface SessionState {
  /** Null when nobody is logged in. */
  token: string | null;

  connection: ConnectionState;

  /** There's data to show. Stays true while reconnecting. */
  isReady: boolean;

  /** Why nobody is logged in. Null when nobody was. */
  logoutReason: LogoutReason | null;
}

const LOGGED_OUT: SessionState = { token: null, connection: 'disconnected', isReady: false, logoutReason: null };

export const createSessionStore = createEventStore<SessionState>({
  initialState: LOGGED_OUT,
  handlers: {
    LOGIN: (_state, { token }) => ({ token, logoutReason: null }),
    READY: () => ({ isReady: true }),
    CONNECTION_STATE_CHANGE: (_state, { state: connection }) => ({ connection }),
    LOGOUT: (_state, { reason }) => ({ ...LOGGED_OUT, logoutReason: reason }),
  },
});
