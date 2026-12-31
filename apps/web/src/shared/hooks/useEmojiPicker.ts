import type { Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { client } from '@/shared/lib/client';
import { emojiUsageStore, getFrequentEmojis } from '@/shared/lib/emojiUsage';
import { useClientStore } from './useClientStore';
import { useUsableEmojis } from './useUsableEmojis';

const MAX_FREQUENT = 42;

/** Give it to an `EmojiPicker`, or to a `ChannelTextArea` as `emojiPickerProps`. */
export const useEmojiPicker = (channel: Channel) => {
  const guilds = useUsableEmojis(channel);
  const skinTone = useClientStore('userSettings', ({ settings }) => settings?.textAndImages?.diversitySurrogate?.value);

  const usage = useStore(emojiUsageStore);
  const frequentlyUsedEmojis = useMemo(() => getFrequentEmojis(usage).slice(0, MAX_FREQUENT), [usage]);

  return {
    guilds,
    frequentlyUsedEmojis,
    diversitySurrogate: skinTone ?? '',
    onDiversitySurrogateChange: (modifier: string) => void client.settings.setSkinTone(modifier),
  };
};
