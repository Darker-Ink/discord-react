import { Permissions, SECOND } from '@core/constants';
import { omit } from '@core/lib';
import type { Channel, SlowmodeKind } from '@core/types';
import { createEventStore } from './createEventStore';

/** Channel id to when the user can do it again. Times in the past mean that there's nothing to wait for. */
export type SlowmodeState = Record<SlowmodeKind, Record<string, number>>;

/** Whether slow mode is for the user at all. `permissions` are the ones they have in the channel. */
export const isSlowmodeActive = ({ rate_limit_per_user: seconds = 0 }: Channel, permissions: bigint) => {
  return seconds > 0 && !(permissions & Permissions.BypassSlowmode);
};

/** The wait gets shorter with the slow mode, but it never gets longer. */
const shorten = (state: SlowmodeState, { id, rate_limit_per_user: seconds }: Channel): SlowmodeState => {
  if (seconds === undefined || !(id in state.message || id in state.thread)) {
    return state;
  }

  const latest = Date.now() + seconds * SECOND;
  const apply = (ends: Record<string, number>) => (id in ends ? { ...ends, [id]: Math.min(ends[id], latest) } : ends);

  return { message: apply(state.message), thread: apply(state.thread) };
};

export const createSlowmodeStore = createEventStore<SlowmodeState>({
  initialState: { message: {}, thread: {} },
  handlers: {
    SLOWMODE_CHANGE: (state, { channelId, kind, until }) => ({
      [kind]: until > Date.now() ? { ...state[kind], [channelId]: until } : omit(state[kind], channelId),
    }),

    CHANNEL_UPDATE: shorten,
    THREAD_UPDATE: shorten,

    LOGOUT: () => ({ message: {}, thread: {} }),
  },
});
