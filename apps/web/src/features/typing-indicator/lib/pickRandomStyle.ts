import { TypingAnimation, type TypingEmoji } from '@discord/core';
import { forEachUnicodeEmoji, type EmojiPickerGuild } from 'discord-mana';
import { SHOWN_SUGGESTIONS } from './shownSuggestions';
import { EMOJI_COUNT } from './typingStyle';

const ANIMATIONS = [TypingAnimation.Pulse, TypingAnimation.Ring, TypingAnimation.Wave];

const pickOne = <Item>(items: readonly Item[]) => items[Math.floor(Math.random() * items.length)];

const getAllEmojis = (guilds: EmojiPickerGuild[]) => {
  const all: TypingEmoji[] = guilds.flatMap(({ emojis }) =>
    emojis
      .filter(({ available }) => available)
      .map(({ id, animated }) => ({ custom_emoji_id: id ?? undefined, animated: animated ?? false })),
  );

  forEachUnicodeEmoji(({ surrogates }) => all.push({ unicode_emoji: surrogates }));

  return all;
};

/** "Surprise Me": any three emoji that the user can use, with any animation and text. */
export const pickRandomStyle = (guilds: EmojiPickerGuild[]) => {
  const all = getAllEmojis(guilds);
  const picked = new Set<TypingEmoji>();

  while (picked.size < Math.min(EMOJI_COUNT, all.length)) {
    picked.add(pickOne(all));
  }

  return { emojis: [...picked], animation: pickOne(ANIMATIONS), suggestion: pickOne(SHOWN_SUGGESTIONS) };
};
