import type { AppDispatcher } from '@core/events';
import { omit } from '@core/lib';
import type { SavedMessage } from '@core/types';
import { createEventStore } from './createEventStore';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';
import type { Message } from '@core/types';

export interface BookmarkPage {
  isLoading: boolean;
  hasFailed: boolean;
  hasMore: boolean;

  /** When the last one that was loaded was saved, for the next page. */
  before: string | null;
}

export interface SavedMessagesState extends BookmarkPage {
  /** By message id. Bookmarks are only in here once they're loaded. */
  saved: Record<string, SavedMessage>;

  /** Every bookmarked message, for its menu. */
  bookmarkIds: Record<string, true>;

  /** Load it again before it's shown, because the user may have missed changes. */
  isStale: boolean;
}

const NOTHING: SavedMessagesState = {
  saved: {},
  bookmarkIds: {},
  isStale: true,
  isLoading: false,
  hasFailed: false,
  hasMore: true,
  before: null,
};

const add = (state: SavedMessagesState, messages: SavedMessage[]): SavedMessagesState => {
  const isReminder = ({ save_data: { due_at: dueAt } }: SavedMessage) => Boolean(dueAt);

  const bookmarks = messages
    .filter((saved) => !isReminder(saved))
    .map(({ save_data: data }) => [data.message_id, true]);

  const reminderIds = messages.filter(isReminder).map(({ save_data: data }) => data.message_id);

  return {
    ...state,
    saved: { ...state.saved, ...Object.fromEntries(messages.map((saved) => [saved.save_data.message_id, saved])) },
    bookmarkIds: { ...omit(state.bookmarkIds, ...reminderIds), ...Object.fromEntries(bookmarks) },
  };
};

const change = (
  state: SavedMessagesState,
  { message_id: id }: MessageIds,
  update: (message: Message) => Message | null,
): SavedMessagesState => {
  const known = state.saved[id];

  return known?.message
    ? { ...state, saved: { ...state.saved, [id]: { ...known, message: update(known.message) } } }
    : state;
};

export const createSavedMessagesStore = (dispatcher: AppDispatcher, stores: MessageHandlerStores) => {
  return createEventStore<SavedMessagesState>({
    initialState: NOTHING,
    handlers: {
      READY: () => ({ isStale: true }),

      SAVED_MESSAGES_LOADED: (_state, { reminders, bookmark_ids: bookmarkIds }) => {
        const bookmarks = Object.fromEntries(bookmarkIds.map((id) => [id, true as const]));

        return add({ ...NOTHING, isStale: false, bookmarkIds: bookmarks, hasMore: bookmarkIds.length > 0 }, reminders);
      },

      BOOKMARKS_CHANGE: (state, { change: changes, loaded = [] }) => {
        // Some can be gone by the time that they're loaded.
        return {
          ...add(
            state,
            loaded.filter(({ save_data: { message_id: id } }) => id in state.bookmarkIds),
          ),
          ...changes,
        };
      },

      SAVED_MESSAGE_CREATE: (state, saved) => add(state, [saved]),

      // It's the same, but it counts as overdue from now on.
      REMINDER_DUE: ({ saved }) => ({ saved: { ...saved } }),

      SAVED_MESSAGE_DELETE: ({ saved, bookmarkIds }, { message_id: id }) => ({
        saved: omit(saved, id),
        bookmarkIds: omit(bookmarkIds, id),
      }),

      ...createMessageHandlers(change, stores),

      MESSAGE_DELETE: (state, { id, channel_id: channelId }) => {
        return change(state, { channel_id: channelId, message_id: id }, () => null);
      },

      MESSAGE_DELETE_BULK: (state, { ids, channel_id: channelId }) => {
        return ids.reduce((next, id) => change(next, { channel_id: channelId, message_id: id }, () => null), state);
      },

      LOGOUT: () => NOTHING,
    },
  })(dispatcher);
};
