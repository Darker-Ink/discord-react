import type { ReactionEmoji, UseKind } from '@discord/core';
import { getUnicodeEmojiBySurrogates, type EmojiPickerEmojiReference } from 'discord-mana';
import { client } from './client';

const CUSTOM_EMOJI_ID = /^\d{16,}$/;

const toReferences = (emojis: string): EmojiPickerEmojiReference[] => {
  return emojis.split(' ').map((name) => ({ id: null, name }));
};

/** What's shown before the user picked any. */
export const DEFAULT_CHAT_EMOJIS = toReferences('💯 👍 👀 😆 🍉 🍴 😋 😩 😫 💩');

export const DEFAULT_REACTIONS = toReferences('💯 👍 👎 ❤️ ☝️ 👀 😩 😆 ✅ ❌');

/** Discord counts custom emojis by id, and others by name. */
const getKey = ({ id, name }: ReactionEmoji) => id ?? getUnicodeEmojiBySurrogates(name ?? '')?.names[0];

export const isCustomEmojiKey = (key: string) => CUSTOM_EMOJI_ID.test(key);

export const toEmojiReference = (key: string): EmojiPickerEmojiReference => {
  return isCustomEmojiKey(key) ? { id: key, name: '' } : { id: null, name: key };
};

/** Adds it to the user's favorites, or takes it out. */
export const toggleFavoriteEmoji = (emoji: ReactionEmoji, isFavorite: boolean) => {
  const key = getKey(emoji);

  if (!key) {
    return;
  }

  if (isFavorite) {
    client.settings.addFavorite('emoji', key);
  } else {
    client.settings.removeFavorite('emoji', key);
  }
};

/** Call it when the user sends or reacts with emojis. */
export const recordEmojis = (kind: Extract<UseKind, 'emoji' | 'reaction'>, emojis: ReactionEmoji[]) => {
  client.settings.recordUse(kind, ...emojis.flatMap((emoji) => getKey(emoji) ?? []));
};
