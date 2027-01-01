import type { Message, SendError } from './message';

/** Why it wasn't sent, or 0 while it waits. */
export const ScheduledMessageState = {
  Scheduled: 0,
  Disabled: 1,
  UnknownUser: 2,
  NotAllowed: 3,
  UnknownChannel: 4,
  SendFailed: 5,
} as const;

/** A message that Discord sends later. */
export interface ScheduledMessage {
  scheduled_message_id: string;
  user_id: string;
  send_at_timestamp: string;

  /** One of `ScheduledMessageState`. */
  state: number;

  create_args: {
    channel_id: string;
    content: string;
    type: number;
    flags?: number;
    message_reference?: Message['message_reference'];
  };

  attachment_uploads?: { filename: string; uploaded_filename: string; description?: string; title?: string }[];

  /** How it will look, without its files. */
  message_preview: Message;
}

/** What didn't work. Never both. */
export interface ScheduleResult {
  message?: ScheduledMessage;
  error?: SendError;
}
