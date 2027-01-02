import type { ReactionEmoji } from '@core/events';
import type {
  BlockedByAutomod,
  DraftKind,
  DraftUpload,
  Message,
  MessagePin,
  SavedDrafts,
  SendError,
  SlowmodeKind,
  ThreadDraft,
  User,
} from '@core/types';

/** Which part of a channel's history was loaded. */
export type HistoryPosition = 'latest' | 'before' | 'after' | 'around';

export interface MessageClientEvents {
  /** Nobody heard from them for a while. */
  TYPING_STOP: { channelId: string; userId: string };

  /** What the user has written but not sent. Without text it's removed. */
  DRAFT_CHANGE: { channelId: string; kind: DraftKind; text: string };

  /** What the user has set for a thread that isn't made yet. Null removes it. */
  THREAD_DRAFT_CHANGE: { channelId: string; change: Partial<ThreadDraft> | null };

  /** From the last time the app was open. */
  DRAFTS_LOADED: SavedDrafts;

  MESSAGES_LOAD_START: { channelId: string };
  MESSAGES_LOAD_FAILED: { channelId: string };

  /** Newest message last. */
  MESSAGES_LOADED: {
    channelId: string;
    messages: Message[];
    position: HistoryPosition;
    hasMoreBefore: boolean;
    hasMoreAfter: boolean;
  };

  /** To show ones that were loaded before. */
  MESSAGES_SHOW_LOADED: { channelId: string; position: HistoryPosition; limit: number; messageId?: string };

  /** Takes out the ones before and after these, to keep the list short. */
  MESSAGES_TRIM: { channelId: string; firstId?: string; lastId?: string };

  /** They have to be loaded again. */
  MESSAGES_CLEAR: { channelId: string };

  MESSAGES_SCROLL: { channelId: string; isAtBottom: boolean };

  /** Only this client has the message, like one from Clyde about something that failed. */
  MESSAGE_CREATE_LOCAL: Message;

  /** The message is shown before Discord has it, with a nonce as its id. */
  MESSAGE_SEND_START: Message;

  /** Some of the people who used a reaction, or who voted for an answer of a poll. */
  REACTORS_LOADED: { messageId: string; emoji: ReactionEmoji; type: number; users: User[] };

  PINS_LOAD_START: { channelId: string };
  PINS_LOAD_FAILED: { channelId: string };

  /** Newest pin first. They go after the ones that are there, unless it's the first page. */
  PINS_LOADED: { channelId: string; pins: MessagePin[]; isFirstPage: boolean; hasMore: boolean };

  /** Files that are attached to the next message of a channel. */
  UPLOADS_ADD: { channelId: string; uploads: DraftUpload[] };

  UPLOAD_CHANGE: { channelId: string; id: string; change: Partial<Omit<DraftUpload, 'id'>> };
  UPLOADS_REMOVE: { channelId: string; ids: string[] };

  /** `progress` goes from 0 to 1. */
  MESSAGE_UPLOAD_PROGRESS: { channelId: string; nonce: string; progress: number };

  /** When the user can do it again in a channel with slow mode. In the past to remove the wait. */
  SLOWMODE_CHANGE: { channelId: string; kind: SlowmodeKind; until: number };

  /** Without an error when it was stopped because one before it failed. */
  MESSAGE_SEND_FAILED: { channelId: string; nonce: string; error?: SendError };

  /** AutoMod didn't like it. Null takes the notice away. */
  MESSAGE_BLOCKED: { channelId: string; messageId: string; blocked: BlockedByAutomod | null };

  /** Discord didn't check its pictures for sensitive media in time. */
  MEDIA_SCAN_TIMEOUT: { messageId: string };
}
