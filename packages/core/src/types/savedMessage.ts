import type { Message } from './message';

/** A message that the user wants to come back to. */
export interface SavedMessage {
  /** Null when it was deleted, or the user can't read it anymore. */
  message: Message | null;

  save_data: {
    channel_id: string;
    message_id: string;
    guild_id?: string | null;
    saved_at: string;

    /** When to remind the user. Null for a bookmark. */
    due_at?: string | null;

    author_summary?: string;
    channel_summary?: string;
    message_summary?: string;
    notes?: string;
  };
}
