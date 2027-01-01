import type { Loadable } from '@core/lib';
import type { RecentActivityEntry } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RecentActivityState {
  /** What people did in the last weeks, by user id. Show it with `getRecentActivity`. */
  entries: Record<string, Loadable<RecentActivityEntry[]>>;
}

export const createRecentActivityStore = createEventStore<RecentActivityState>({
  initialState: { entries: {} },
  handlers: {
    RECENT_ACTIVITY_CHANGE: (state, { userId, entries }) => ({ entries: { ...state.entries, [userId]: entries } }),
    READY: () => ({ entries: {} }),
    LOGOUT: () => ({ entries: {} }),
  },
});
