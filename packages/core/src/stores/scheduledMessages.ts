import { keyBy, omit } from '@core/lib';
import type { ScheduledMessage } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ScheduledMessagesState {
  /** By their own id, which isn't the id they get when they're sent. */
  scheduledMessages: Record<string, ScheduledMessage>;

  status: 'unloaded' | 'loading' | 'loaded' | 'failed';
}

const EMPTY: ScheduledMessagesState = { scheduledMessages: {}, status: 'unloaded' };

export const createScheduledMessagesStore = createEventStore<ScheduledMessagesState>({
  initialState: EMPTY,
  handlers: {
    // Discord doesn't say when one was sent, so they have to be loaded again.
    READY: () => EMPTY,

    SCHEDULED_MESSAGES_LOAD_START: () => ({ status: 'loading' }),
    SCHEDULED_MESSAGES_LOAD_FAILED: () => ({ status: 'failed' }),

    SCHEDULED_MESSAGES_LOADED: (_state, { messages }) => ({
      scheduledMessages: keyBy(messages, ({ scheduled_message_id: id }) => id),
      status: 'loaded',
    }),

    SCHEDULED_MESSAGE_CHANGE: ({ scheduledMessages }, { message }) => ({
      scheduledMessages: { ...scheduledMessages, [message.scheduled_message_id]: message },
    }),

    SCHEDULED_MESSAGE_REMOVED: ({ scheduledMessages }, { id }) => ({ scheduledMessages: omit(scheduledMessages, id) }),

    LOGOUT: () => EMPTY,
  },
});
