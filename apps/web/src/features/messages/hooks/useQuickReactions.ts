import { DEFAULT_QUICK_REACTIONS, getUnicodeEmojiBySurrogates, type HoverBarEmoji } from 'discord-mana';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { emojiUsageStore, getFrequentEmojis } from '@/shared/lib/emojiUsage';

/** The emojis the user picks the most, filled up with Discord's. */
export const useQuickReactions = (count: number): HoverBarEmoji[] => {
  const used = useStore(emojiUsageStore);

  return useMemo(() => {
    const frequent = getFrequentEmojis(used).map(({ id, name, animated }): HoverBarEmoji => {
      return id
        ? { id, name, animated }
        : { name: getUnicodeEmojiBySurrogates(name)?.names[0] ?? name, surrogates: name };
    });

    const others = DEFAULT_QUICK_REACTIONS.filter(({ name }) => !frequent.some((emoji) => emoji.name === name));

    return [...frequent, ...others].slice(0, count);
  }, [used, count]);
};
