import type { User } from '@core/types';
import { createEventStore } from './createEventStore';

export interface CurrentUserState {
  user: User | null;
}

export const createCurrentUserStore = createEventStore<CurrentUserState>({
  initialState: { user: null },
  handlers: {
    READY: (_state, { user }) => ({ user }),
    USER_UPDATE: ({ user: known }, user) => ({ user: { ...known, ...user } }),
    LOGOUT: () => ({ user: null }),
  },
});
