import type { ScheduledMessage } from '@core/types';

export interface ScheduledMessageClientEvents {
  SCHEDULED_MESSAGES_LOAD_START: void;
  SCHEDULED_MESSAGES_LOADED: { messages: ScheduledMessage[] };
  SCHEDULED_MESSAGES_LOAD_FAILED: void;

  /** A new one, or one that was edited. */
  SCHEDULED_MESSAGE_CHANGE: { message: ScheduledMessage };

  /** It was sent or taken back. */
  SCHEDULED_MESSAGE_REMOVED: { id: string };
}
