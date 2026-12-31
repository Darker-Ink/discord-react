import type { Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { client } from '@/shared/lib/client';
import { DEFAULT_CHAT_EMOJIS, emojiUsageStore, getFrequentEmojis } from '@/shared/lib/emojiUsage';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { useClientStore } from './useClientStore';
import { useUsableEmojis } from './useUsableEmojis';

const MAX_FREQUENT = 42;

/** Give it to an `EmojiPicker`, or to a `ChannelTextArea` as `emojiPickerProps`. */
export const useEmojiPicker = (channel: Channel, defaults = DEFAULT_CHAT_EMOJIS) => {
  const guilds = useUsableEmojis(channel);
  const skinTone = useClientStore('userSettings', ({ settings }) => settings?.textAndImages?.diversitySurrogate?.value);

  const usage = useStore(emojiUsageStore);

  const frequentlyUsedEmojis = useMemo(() => {
    const frequent = getFrequentEmojis(usage).slice(0, MAX_FREQUENT);

    return frequent.length > 0 ? frequent : defaults;
  }, [usage, defaults]);

  return {
    guilds,
    frequentlyUsedEmojis,
    diversitySurrogate: skinTone ?? '',
    onAddEmoji: notBuiltYet,
    onDiversitySurrogateChange: (modifier: string) => void client.settings.setSkinTone(modifier),
  };
};
