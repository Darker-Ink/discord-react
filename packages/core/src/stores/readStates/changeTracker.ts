import type { ReadState } from '@core/types';

export const NO_READ_STATE: ReadState = {
  latestId: null,
  latestPin: null,
  lastReadId: null,
  lastReadPin: null,
  mentionCount: 0,
  unreadCount: 0,
  isEstimated: false,
  markerId: null,
  isMarkerOld: false,
  flags: null,
  lastViewed: null,
  lastReadIdOnOpen: null,
  isSaved: false,
};

export interface ReadStatesState {
  /**
   * By channel id. It's the same map after a change, because copying it for every message would be slow with many
   * channels. What's in it is replaced and not changed, so select one of them, or `version` to follow all.
   */
  readStates: ReadonlyMap<string, ReadState>;

  /** Goes up with every change. */
  version: number;

  /** The channels that the last change was about. Null when it was about all of them. */
  changedIds: readonly string[] | null;
}

const isSame = (a: ReadState, b: ReadState) =>
  (Object.keys(b) as (keyof ReadState)[]).every((key) => a[key] === b[key]);

/** Lets event handlers change a few read states at once, and only says so when something is different. */
export const createChangeTracker = () => {
  const readStates = new Map<string, ReadState>();
  const changedIds = new Set<string>();

  const get = (channelId: string) => readStates.get(channelId) ?? NO_READ_STATE;

  const update = (channelId: string, changes: Partial<ReadState>) => {
    const known = readStates.get(channelId);
    const next = { ...(known ?? NO_READ_STATE), ...changes };

    if (!known || !isSame(known, next)) {
      readStates.set(channelId, next);
      changedIds.add(channelId);
    }
  };

  const remove = (channelId: string) => {
    if (readStates.delete(channelId)) {
      changedIds.add(channelId);
    }
  };

  return {
    initialState: { readStates, version: 0, changedIds: null } satisfies ReadStatesState,
    get,
    update,
    remove,

    clear: () => readStates.clear(),

    /** The new state after the calls above. */
    finish: (state: ReadStatesState): ReadStatesState => {
      if (changedIds.size === 0) {
        return state;
      }

      const next = { readStates, version: state.version + 1, changedIds: [...changedIds] };

      changedIds.clear();

      return next;
    },

    /** Like `finish`, for when everything is different. */
    finishAll: (state: ReadStatesState): ReadStatesState => {
      changedIds.clear();

      return { readStates, version: state.version + 1, changedIds: null };
    },
  };
};
