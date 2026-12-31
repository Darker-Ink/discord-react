import type { EmojiPickerSelectedEmoji } from 'discord-mana';

export interface CustomStatus {
  text: string;
  emoji: Pick<EmojiPickerSelectedEmoji, 'id' | 'name' | 'animated'> | null;

  /** In milliseconds since 1970. Null keeps it until it's removed. */
  expiresAt: number | null;
}

export const MAX_STATUS_LENGTH = 128;
