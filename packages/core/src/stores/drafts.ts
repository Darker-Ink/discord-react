import { omit } from '@core/lib';
import type { Draft, DraftKind, SavedDrafts } from '@core/types';
import { createEventStore } from './createEventStore';

/** Longer than any message can be. */
const MAX_LENGTH = 4500;

export type DraftsState = SavedDrafts;

/** Undefined when nothing is left, so the channel can go too. */
const changeDraft = (drafts: Partial<Record<DraftKind, Draft>> = {}, kind: DraftKind, text: string) => {
  const { [kind]: _old, ...others } = drafts;

  const next =
    text.trim() === '' ? others : { ...others, [kind]: { text: text.slice(0, MAX_LENGTH), timestamp: Date.now() } };

  return Object.keys(next).length > 0 ? next : undefined;
};

const removeChannel = ({ drafts, threads }: DraftsState, { id }: { id: string }) => ({
  drafts: omit(drafts, id),
  threads: omit(threads, id),
});

/** The channels with something that isn't sent, the last one that was changed first. */
export const getRecentDrafts = ({ drafts }: DraftsState, kind: DraftKind = 'message') => {
  return Object.entries(drafts)
    .flatMap(([channelId, { [kind]: draft }]) => (draft ? [{ channelId, ...draft }] : []))
    .sort((a, b) => b.timestamp - a.timestamp);
};

export const createDraftsStore = createEventStore<DraftsState>({
  initialState: { drafts: {}, threads: {} },
  handlers: {
    DRAFTS_LOADED: (_state, saved) => saved,

    DRAFT_CHANGE: (state, { channelId, kind, text }) => {
      if ((state.drafts[channelId]?.[kind]?.text ?? '') === text) {
        return state;
      }

      const changed = changeDraft(state.drafts[channelId], kind, text);

      return { drafts: changed ? { ...state.drafts, [channelId]: changed } : omit(state.drafts, channelId) };
    },

    THREAD_DRAFT_CHANGE: ({ threads }, { channelId, change }) => ({
      threads: change ? { ...threads, [channelId]: { ...threads[channelId], ...change } } : omit(threads, channelId),
    }),

    CHANNEL_DELETE: removeChannel,
    THREAD_DELETE: removeChannel,

    LOGOUT: () => ({ drafts: {}, threads: {} }),
  },
});
