import { keyBy } from '@core/lib';
import type { Activity, Session } from '@core/types';
import { createEventStore } from './createEventStore';

export interface SessionsState {
  /** Everywhere the account is online, by session id. */
  sessions: Record<string, Session>;

  /** The one of this client. */
  ownId: string | null;
}

const NO_ACTIVITIES: Activity[] = [];

/** What the user does on the device they used last, when that isn't this one. */
export const getRemoteActivities = ({ sessions, ownId }: SessionsState) => {
  const remote = Object.values(sessions).find(({ active, session_id: id }) => active && id !== ownId);

  return remote?.activities ?? NO_ACTIVITIES;
};

const keyBySession = (sessions: Session[]) => keyBy(sessions, ({ session_id: id }) => id);

export const createSessionsStore = createEventStore<SessionsState>({
  initialState: { sessions: {}, ownId: null },
  handlers: {
    READY: (_state, { sessions, sessionId }) => ({ sessions: keyBySession(sessions), ownId: sessionId }),
    SESSIONS_REPLACE: (_state, sessions) => ({ sessions: keyBySession(sessions) }),
    LOGOUT: () => ({ sessions: {}, ownId: null }),
  },
});
