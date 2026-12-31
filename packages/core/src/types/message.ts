import type { APIMessage, APIReaction } from 'discord-api-types/v10';
import type { Member } from './guild';
import type { User } from './user';

export interface OutgoingFile {
  file: File;

  /** Alt text. */
  description?: string | null;

  isSpoiler?: boolean;
}

export type Reaction = APIReaction;

/** Why a message wasn't sent. */
export interface SendError {
  /** The answer's. Missing when Discord couldn't be reached. */
  status?: number;

  /** Discord's error code, or 0 when it has none. */
  code: number;

  message: string;
}

export interface BlockedByAutomod {
  /** Why, in the words of the server. */
  reason?: string;

  /** The message is there, only its edit isn't. */
  isEdit: boolean;
}

export interface Message extends Omit<APIMessage, 'author' | 'nonce' | 'referenced_message'> {
  author: User;
  guild_id?: string;
  member?: Omit<Member, 'user_id'>;
  nonce?: string | number;

  /** The message a reply is for. Null when it was deleted, undefined when Discord didn't send it. */
  referenced_message?: Message | null;

  /** Only on messages this client is sending or failed to send. */
  sendState?: 'sending' | 'failed';

  sendError?: SendError;

  /** The files that go with it, and how much of them is uploaded, from 0 to 1. */
  upload?: { files: OutgoingFile[]; progress: number };

  blockedByAutomod?: BlockedByAutomod;
}
