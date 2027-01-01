import { keyBy, omit } from '@core/lib';
import type { FriendSuggestion } from '@core/types';
import { createEventStore } from './createEventStore';

export interface FriendSuggestionsState {
  /** People from the user's contacts and connected accounts, by id. */
  suggestions: Record<string, FriendSuggestion>;

  /** Known before they're loaded. */
  count: number;
}

const withCount = (suggestions: Record<string, FriendSuggestion>): FriendSuggestionsState => {
  return { suggestions, count: Object.keys(suggestions).length };
};

export const createFriendSuggestionsStore = createEventStore<FriendSuggestionsState>({
  initialState: { suggestions: {}, count: 0 },
  handlers: {
    READY: (_state, { friendSuggestionCount: count }) => ({ suggestions: {}, count }),

    FRIEND_SUGGESTIONS_LOADED: (_state, { suggestions }) => {
      return withCount(keyBy(suggestions, ({ suggested_user: user }) => user.id));
    },

    FRIEND_SUGGESTION_CREATE: ({ suggestions, count }, suggestion) => {
      const { id } = suggestion.suggested_user;

      return {
        suggestions: { ...suggestions, [id]: suggestion },
        count: suggestions[id] ? count : count + 1,
      };
    },

    FRIEND_SUGGESTION_DELETE: ({ suggestions, count }, { suggested_user_id: id }) => ({
      suggestions: omit(suggestions, id),
      count: Math.max(count - 1, 0),
    }),

    LOGOUT: () => ({ suggestions: {}, count: 0 }),
  },
});
