import type { Guild } from '@discord-react/core';
import {
  DEFAULT_QUICK_REACTIONS,
  getUnicodeEmojiByName,
  getUnicodeEmojiBySurrogates,
  type HoverBarEmoji,
} from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import { isCustomEmojiKey } from '@/shared/lib/emojiUsage';

/** Null for emojis that are gone, or from a server the user left. */
const findEmoji = (key: string, guilds: Record<string, Guild>): HoverBarEmoji | null => {
  if (isCustomEmojiKey(key)) {
    const emoji = Object.values(guilds)
      .flatMap(({ emojis }) => emojis)
      .find(({ id }) => id === key);

    return emoji ? { id: key, name: emoji.name ?? '', animated: emoji.animated } : null;
  }

  const emoji = getUnicodeEmojiByName(key) ?? getUnicodeEmojiBySurrogates(key);

  return emoji ? { name: emoji.names[0] ?? key, surrogates: emoji.surrogates } : null;
};

/** The emojis the user reacts with the most, filled up with Discord's. */
export const useQuickReactions = (count: number): HoverBarEmoji[] => {
  const keys = useFrequentKeys('reaction');
  const guilds = useClientStore('guilds', (state) => state.guilds);

  return useMemo(() => {
    const frequent: HoverBarEmoji[] = [];

    for (const key of keys) {
      const emoji = frequent.length < count ? findEmoji(key, guilds) : null;

      if (emoji) {
        frequent.push(emoji);
      }
    }

    const others = DEFAULT_QUICK_REACTIONS.filter(({ name }) => !frequent.some((emoji) => emoji.name === name));

    return [...frequent, ...others].slice(0, count);
  }, [keys, guilds, count]);
};
