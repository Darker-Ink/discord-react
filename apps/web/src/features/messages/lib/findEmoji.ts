import { getUnicodeEmojiByName, getUnicodeEmojiBySurrogates, type HoverBarEmoji } from 'discord-mana';
import { isCustomEmojiKey } from '@/shared/lib/emojiUsage';

interface CustomEmoji {
  id: string | null;
  name: string | null;
  animated?: boolean;
}

/** The emoji that a key of the user's favorites or uses stands for. Null when it isn't one of `customEmojis` anymore. */
export const findEmoji = (key: string, customEmojis: CustomEmoji[]): HoverBarEmoji | null => {
  if (isCustomEmojiKey(key)) {
    const emoji = customEmojis.find(({ id }) => id === key);

    return emoji ? { id: key, name: emoji.name ?? '', animated: emoji.animated } : null;
  }

  const emoji = getUnicodeEmojiByName(key) ?? getUnicodeEmojiBySurrogates(key);

  return emoji ? { name: emoji.names[0] ?? key, surrogates: emoji.surrogates } : null;
};
