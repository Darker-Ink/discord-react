import { DEFAULT_QUICK_REACTIONS, type HoverBarEmoji } from 'discord-mana';
import { useMemo } from 'react';
import { findEmoji } from '@/features/messages/lib/findEmoji';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';

/** The emojis the user reacts with the most, filled up with Discord's. */
export const useQuickReactions = (count: number): HoverBarEmoji[] => {
  const keys = useFrequentKeys('reaction');
  const guilds = useClientStore('guilds', (state) => state.guilds);

  return useMemo(() => {
    const customEmojis = Object.values(guilds).flatMap(({ emojis }) => emojis);
    const frequent: HoverBarEmoji[] = [];

    for (const key of keys) {
      const emoji = frequent.length < count ? findEmoji(key, customEmojis) : null;

      if (emoji) {
        frequent.push(emoji);
      }
    }

    const others = DEFAULT_QUICK_REACTIONS.filter(({ name }) => !frequent.some((emoji) => emoji.name === name));

    return [...frequent, ...others].slice(0, count);
  }, [keys, guilds, count]);
};
