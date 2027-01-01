import { type Channel, getUserSetting } from '@discord/core';
import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { DEFAULT_CHAT_EMOJIS, DEFAULT_REACTIONS, toEmojiReference } from '@/shared/lib/emojiUsage';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { useClientStore } from './useClientStore';
import { useFrequentKeys } from './useFrequentKeys';
import { useUsableEmojis } from './useUsableEmojis';

const MAX_FREQUENT = 42;

/**
 * Give it to an `EmojiPicker`, or to a `ChannelTextArea` as `emojiPickerProps`. Without a channel it's for the user's
 * status.
 */
export const useEmojiPicker = (channel?: Channel, kind: 'emoji' | 'reaction' = 'emoji') => {
  const guilds = useUsableEmojis(channel);
  const skinTone = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'skinTone'));

  const frequentKeys = useFrequentKeys(kind);

  const frequentlyUsedEmojis = useMemo(() => {
    if (frequentKeys.length === 0) {
      return kind === 'emoji' ? DEFAULT_CHAT_EMOJIS : DEFAULT_REACTIONS;
    }

    return frequentKeys.slice(0, MAX_FREQUENT).map(toEmojiReference);
  }, [frequentKeys, kind]);

  return {
    guilds,
    frequentlyUsedEmojis,
    diversitySurrogate: skinTone,
    onAddEmoji: notBuiltYet,
    onDiversitySurrogateChange: (modifier: string) => client.settings.set('skinTone', modifier),
  };
};
