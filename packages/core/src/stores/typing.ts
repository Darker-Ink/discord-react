import { SECOND } from '@core/constants';
import { omit } from '@core/lib';
import { createEventStore } from './createEventStore';

/** Discord sends the event again every 8 seconds while someone types. */
export const TYPING_DURATION = 10 * SECOND;

export interface TypingState {
  /** Channel id, then user id, to when they started. Blocked people are in here too. */
  typing: Record<string, Record<string, number>>;
}

const remove = ({ typing }: TypingState, channelId: string, userId: string) => {
  const users = typing[channelId];

  if (!users || !(userId in users)) {
    return { typing };
  }

  const others = omit(users, userId);

  return { typing: Object.keys(others).length > 0 ? { ...typing, [channelId]: others } : omit(typing, channelId) };
};

export const createTypingStore = createEventStore<TypingState>({
  initialState: { typing: {} },
  handlers: {
    TYPING_START: ({ typing }, { channel_id: channelId, user_id: userId }) => ({
      typing: { ...typing, [channelId]: { ...typing[channelId], [userId]: Date.now() } },
    }),

    TYPING_STOP: (state, { channelId, userId }) => remove(state, channelId, userId),
    MESSAGE_CREATE: (state, { channel_id: channelId, author }) => remove(state, channelId, author.id),

    READY: () => ({ typing: {} }),
    LOGOUT: () => ({ typing: {} }),
  },
});
