import type { APIUser } from 'discord-api-types/v10';
import { createEventStore } from './createEventStore';

export interface CurrentUserState {
  /** The person who is logged in. */
  user: APIUser | null;
}

export const createCurrentUserStore = createEventStore<CurrentUserState>({
  initialState: { user: null },
  handlers: {
    READY: (_state, { user }) => ({ user }),
    USER_UPDATE: (_state, user) => ({ user }),
    LOGOUT: () => ({ user: null }),
  },
});
