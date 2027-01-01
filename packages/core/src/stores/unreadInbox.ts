import type { AppDispatcher } from '@core/events';
import type { Message, UnreadEntry } from '@core/types';
import { createEventStore } from './createEventStore';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';

/** What was new when the list was opened. */
export interface UnreadInboxState {
  entries: UnreadEntry[];

  /** `more` when there are entries that weren't loaded yet. */
  status: 'more' | 'loading' | 'done';
}

const NOTHING: UnreadInboxState = { entries: [], status: 'done' };

const changeMessages = (
  state: UnreadInboxState,
  channelId: string,
  update: (messages: Message[]) => Message[],
): UnreadInboxState => {
  const isKnown = state.entries.some(({ id, messages }) => id === channelId && messages.length > 0);

  return isKnown
    ? {
        ...state,
        
entries: state.entries.map((entry) => {
          return entry.id === channelId ? { ...entry, messages: update(entry.messages) } : entry;
        }),
      }
    : state;
};

const changeMessage = (
  state: UnreadInboxState,
  { channel_id: channelId, message_id: messageId }: MessageIds,
  update: (message: Message) => Message,
) => {
  return changeMessages(state, channelId, (messages) => {
    return messages.map((message) => (message.id === messageId ? update(message) : message));
  });
};

const removeMessages = (state: UnreadInboxState, channelId: string, ids: string[]) => {
  return changeMessages(state, channelId, (messages) => messages.filter(({ id }) => !ids.includes(id)));
};

export const createUnreadInboxStore = (dispatcher: AppDispatcher, stores: MessageHandlerStores) => {
  return createEventStore<UnreadInboxState>({
    initialState: NOTHING,
    handlers: {
      UNREAD_INBOX_CHANGE: (_state, change) => change,

      ...createMessageHandlers(changeMessage, stores),

      MESSAGE_DELETE: (state, { id, channel_id: channelId }) => removeMessages(state, channelId, [id]),
      MESSAGE_DELETE_BULK: (state, { ids, channel_id: channelId }) => removeMessages(state, channelId, ids),

      LOGOUT: () => NOTHING,
    },
  })(dispatcher);
};
