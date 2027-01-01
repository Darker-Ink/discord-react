import { createEventStore } from './createEventStore';

/** How far the archived threads of a channel are loaded, for one way to filter them. */
export interface ArchivedThreadList {
  channelId: string;
  isLoading: boolean;
  hasFailed: boolean;

  /** There are older ones. */
  hasMore: boolean;

  /** How many were loaded, for asking for the next ones. */
  offset: number;

  /** The newest message of the last one that was loaded. */
  oldestId: string | null;
}

export interface ArchivedThreadsState {
  /** By `getArchivedListKey`. The threads are in the channels, see `getArchivedThreads`. */
  lists: Record<string, ArchivedThreadList>;
}

const NOTHING_LOADED: Omit<ArchivedThreadList, 'channelId'> = {
  isLoading: false,
  hasFailed: false,
  hasMore: true,
  offset: 0,
  oldestId: null,
};

export const createArchivedThreadsStore = createEventStore<ArchivedThreadsState>({
  initialState: { lists: {} },
  handlers: {
    // Which ones are archived can have changed.
    READY: () => ({ lists: {} }),

    ARCHIVED_THREADS_CHANGE: ({ lists }, { key, channelId, change }) => ({
      lists: { ...lists, [key]: { ...NOTHING_LOADED, ...lists[key], ...change, channelId } },
    }),

    CHANNEL_DELETE: (state, { id }) => {
      const kept = Object.entries(state.lists).filter(([, { channelId }]) => channelId !== id);

      return kept.length === Object.keys(state.lists).length ? state : { lists: Object.fromEntries(kept) };
    },

    LOGOUT: () => ({ lists: {} }),
  },
});
