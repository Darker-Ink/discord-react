import { getUnicodeEmojiBySurrogates } from 'discord-mana';
import { recordEmoji } from '@/shared/lib/emojiUsage';

const CUSTOM_EMOJI = /<(a?):(\w+):(\d+)>/g;

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Counts the emojis of a message, for the frequently used ones in the picker. */
export const recordSentEmojis = (content: string) => {
  for (const [, animated, name, id] of content.matchAll(CUSTOM_EMOJI)) {
    recordEmoji({ id, name, animated: animated !== '' });
  }

  for (const { segment } of segmenter.segment(content)) {
    if (getUnicodeEmojiBySurrogates(segment)) {
      recordEmoji({ id: null, name: segment });
    }
  }
};
