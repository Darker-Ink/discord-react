import { SECOND } from '@core/constants';
import { omit } from '@core/lib';
import type { TypingStyle } from '@core/types';
import { createEventStore } from './createEventStore';

/** Discord sends the event again every 8 seconds while someone types. */
export const TYPING_DURATION = 10 * SECOND;

export interface TypingState {
  /** Channel id, then user id, to when they started. Blocked people are in here too. */
  typing: Record<string, Record<string, number>>;

  /** How the people who are typing want it to look, by user id. */
  styles: Record<string, TypingStyle>;
}

const NOBODY: TypingState = { typing: {}, styles: {} };

const remove = (state: TypingState, channelId: string, userId: string) => {
  const users = state.typing[channelId];

  if (!users || !(userId in users)) {
    return state;
  }

  const others = omit(users, userId);

  const typing =
    Object.keys(others).length > 0 ? { ...state.typing, [channelId]: others } : omit(state.typing, channelId);

  const isStillTyping = Object.values(typing).some((inChannel) => userId in inChannel);

  return { typing, styles: isStillTyping ? state.styles : omit(state.styles, userId) };
};

export const createTypingStore = createEventStore<TypingState>({
  initialState: NOBODY,
  handlers: {
    TYPING_START: ({ typing, styles }, { channel_id: channelId, user_id: userId, typing_indicator_style: style }) => ({
      typing: { ...typing, [channelId]: { ...typing[channelId], [userId]: Date.now() } },
      styles: style ? { ...styles, [userId]: style } : omit(styles, userId),
    }),

    TYPING_STOP: (state, { channelId, userId }) => remove(state, channelId, userId),
    MESSAGE_CREATE: (state, { channel_id: channelId, author }) => remove(state, channelId, author.id),

    READY: () => NOBODY,
    LOGOUT: () => NOBODY,
  },
});
