import { MINUTE, Routes } from '@core/constants';
import { updateLoaded } from '@core/lib';
import type { RecentActivityEntry } from '@core/types';
import type { createApplicationActions } from './applications';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** Games, shows and music from the last weeks that people have on their profile. */
export const createRecentActivityActions = (
  context: ActionContext,
  applications: Pick<ReturnType<typeof createApplicationActions>, 'ensure'>,
) => {
  const { rest, dispatcher, stores } = context;

  /** For their icons. Without this, the entries only have a name. */
  const loadApplications = (entries: RecentActivityEntry[]) => {
    return applications.ensure(
      entries.flatMap(({ extra }) => ('application_id' in extra && extra.application_id ? extra.application_id : [])),
    );
  };

  return {
    /** Call it when a full profile opens. */
    load: createLoader<RecentActivityEntry[]>(context, {
      maxAge: MINUTE,
      get: (userId) => stores.recentActivity.getState().entries[userId],
      set: (userId, entries) => dispatcher.dispatch('RECENT_ACTIVITY_CHANGE', { userId, entries }),

      request: async (userId) => {
        const { entries } = await rest.get<{ entries: RecentActivityEntry[] }>(Routes.recentActivity.of(userId));

        void loadApplications(entries);

        return entries;
      },
    }),

    /** Removes an entry of the user's own, and what Discord remembers of that game, show or app. */
    clearHistory: async (entryId: string) => {
      await rest.delete(Routes.recentActivity.history(entryId));

      const userId = stores.currentUser.getState().user?.id ?? '';

      const entries = updateLoaded(stores.recentActivity.getState().entries, userId, (list) => {
        return list.filter(({ id }) => id !== entryId);
      })[userId];

      if (entries) {
        dispatcher.dispatch('RECENT_ACTIVITY_CHANGE', { userId, entries });
      }
    },
  };
};
