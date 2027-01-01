import { isEqual } from '@core/lib';
import type { User } from '@core/types';
import { createEventStore } from './createEventStore';

export interface CurrentUserState {
  user: User | null;
}

export const createCurrentUserStore = createEventStore<CurrentUserState>({
  initialState: { user: null },
  handlers: {
    READY: (_state, { user }) => ({ user }),

    USER_UPDATE: (state, update) => {
      const user = { ...state.user, ...update };

      return isEqual(state.user, user) ? state : { user };
    },

    LOGOUT: () => ({ user: null }),
  },
});
