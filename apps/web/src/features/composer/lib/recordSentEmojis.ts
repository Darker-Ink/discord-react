import type { ReactionEmoji } from '@discord-react/core';
import { getUnicodeEmojiBySurrogates } from 'discord-mana';
import { recordEmojis } from '@/shared/lib/emojiUsage';

const CUSTOM_EMOJI = /<(a?):(\w+):(\d+)>/g;

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Counts the emojis of a message, for the frequently used ones in the picker. */
export const recordSentEmojis = (content: string) => {
  const emojis = Array.from(content.matchAll(CUSTOM_EMOJI), ([, , name, id]): ReactionEmoji => {
    return { id: id ?? null, name: name ?? null };
  });

  for (const { segment } of segmenter.segment(content)) {
    if (getUnicodeEmojiBySurrogates(segment)) {
      emojis.push({ id: null, name: segment });
    }
  }

  recordEmojis('emoji', emojis);
};
