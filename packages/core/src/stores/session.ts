import type { ConnectionState } from '@core/gateway';
import { createEventStore } from './createEventStore';

export interface SessionState {
  /** Null when nobody is logged in. */
  token: string | null;

  connection: ConnectionState;

  /** There's data to show. Stays true while reconnecting. */
  isReady: boolean;
}

const LOGGED_OUT: SessionState = { token: null, connection: 'disconnected', isReady: false };

export const createSessionStore = createEventStore<SessionState>({
  initialState: LOGGED_OUT,
  handlers: {
    LOGIN: (_state, { token }) => ({ token }),
    READY: () => ({ isReady: true }),
    CONNECTION_STATE_CHANGE: (_state, { state: connection }) => ({ connection }),
    LOGOUT: () => LOGGED_OUT,
  },
});
