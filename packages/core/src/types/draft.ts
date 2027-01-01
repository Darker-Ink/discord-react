import type { ChannelType } from 'discord-api-types/v10';

/** `thread` is the first message of a thread that isn't made yet, `forward` the text that goes with a forwarded one. */
export type DraftKind = 'message' | 'thread' | 'forward';

export interface Draft {
  text: string;

  /** When it was changed. */
  timestamp: number;
}

/** A thread that the user is making. */
export interface ThreadDraft {
  name?: string;
  type?: ChannelType;

  /** In minutes. */
  autoArchiveDuration?: number;

  /** Missing when it isn't made from a message. */
  parentMessageId?: string;
}

/** By channel id. */
export interface SavedDrafts {
  drafts: Record<string, Partial<Record<DraftKind, Draft>>>;
  threads: Record<string, ThreadDraft>;
}
