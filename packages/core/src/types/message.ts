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

export interface Message extends Omit<APIMessage, 'author' | 'nonce' | 'referenced_message'> {
  author: User;
  guild_id?: string;
  member?: Omit<Member, 'user_id'>;
  nonce?: string | number;
  referenced_message?: Message | null;

  /** Only on messages this client is sending or failed to send. */
  sendState?: 'sending' | 'failed';

  /** The files that go with it, and how much of them is uploaded, from 0 to 1. */
  upload?: { files: OutgoingFile[]; progress: number };
}
