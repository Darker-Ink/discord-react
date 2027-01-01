import type { Channel } from '@discord/core';
import { useMemo } from 'react';
import { findEmoji } from '@/features/messages/lib/findEmoji';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { useFavoriteKeys } from '@/shared/hooks/useFavoriteKeys';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import { DEFAULT_REACTIONS } from '@/shared/lib/emojiUsage';

const DEFAULT_KEYS = DEFAULT_REACTIONS.map(({ name }) => name);

/** The user's favorite emojis and the ones they react with the most, without those they can't use in the channel. */
export const useMenuReactions = (channel?: Channel) => {
  const guilds = useEmojiGuilds(channel);
  const favoriteKeys = useFavoriteKeys('emoji');
  const frequentKeys = useFrequentKeys('reaction');

  return useMemo(() => {
    const usable = guilds.flatMap(({ emojis }) => emojis.filter((emoji) => emoji.available && !emoji.isNitroLocked));
    const keys = new Set([...favoriteKeys, ...(frequentKeys.length > 0 ? frequentKeys : DEFAULT_KEYS)]);

    return [...keys].flatMap((key) => findEmoji(key, usable) ?? []);
  }, [guilds, favoriteKeys, frequentKeys]);
};
