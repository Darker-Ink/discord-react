import { omit, updateKey } from '@core/lib';
import { createEventStore } from './createEventStore';

/** Discord sends the event again every 8 seconds while someone types. */
export const TYPING_DURATION = 10_000;

export interface TypingState {
  /** Channel id, then user id, to when they started. Old ones have to be ignored by age. */
  typing: Record<string, Record<string, number>>;
}

export const createTypingStore = createEventStore<TypingState>({
  initialState: { typing: {} },
  handlers: {
    TYPING_START: ({ typing }, { channel_id: channelId, user_id: userId }) => ({
      typing: { ...typing, [channelId]: { ...typing[channelId], [userId]: Date.now() } },
    }),

    MESSAGE_CREATE: ({ typing }, { channel_id: channelId, author }) => ({
      typing: updateKey(typing, channelId, (users) => (author.id in users ? omit(users, author.id) : users)),
    }),

    LOGOUT: () => ({ typing: {} }),
  },
});
