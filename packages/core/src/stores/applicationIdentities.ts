import { updateKey, updateLoaded, type Loadable } from '@core/lib';
import type { ApplicationIdentity } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ApplicationIdentitiesState {
  /** People's accounts in apps and games, by user id. Their `loadedAt` is 0 when something changed since. */
  identities: Record<string, Loadable<ApplicationIdentity[]>>;
}

export const createApplicationIdentitiesStore = createEventStore<ApplicationIdentitiesState>({
  initialState: { identities: {} },
  handlers: {
    APPLICATION_IDENTITIES_CHANGE: (state, { userId, identities }) => ({
      identities: { ...state.identities, [userId]: identities },
    }),

    USER_APPLICATION_IDENTITY_UPDATE: ({ identities }, { user_id: userId }) => ({
      identities: updateKey(identities, userId, (known) => ({ ...known, loadedAt: 0 })),
    }),

    USER_APPLICATION_IDENTITY_REMOVE: ({ identities }, { user_id: userId, application_id: applicationId }) => ({
      identities: updateLoaded(identities, userId, (list) => {
        return list.filter(({ application_id: id }) => id !== applicationId);
      }),
    }),

    LOGOUT: () => ({ identities: {} }),
  },
});
