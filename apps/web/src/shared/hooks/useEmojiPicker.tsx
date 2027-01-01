import { type Channel, getFavorites, getUserSetting } from '@discord/core';
import type { EmojiPickerProps } from 'discord-mana';
import { useMemo } from 'react';
import { EmojiMenu } from '@/shared/components/EmojiButton/EmojiMenu';
import { client } from '@/shared/lib/client';
import { DEFAULT_CHAT_EMOJIS, DEFAULT_REACTIONS, toEmojiReference, toggleFavoriteEmoji } from '@/shared/lib/emojiUsage';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { useClientStore } from './useClientStore';
import { useFrequentKeys } from './useFrequentKeys';
import { useUsableEmojis } from './useUsableEmojis';

const MAX_FREQUENT = 42;

const renderEmojiMenu: EmojiPickerProps['renderEmojiMenu'] = (emoji, menu) => <EmojiMenu emoji={emoji} {...menu} />;

/**
 * Give it to an `EmojiPicker`, or to a `ChannelTextArea` as `emojiPickerProps`. Without a channel it's for the user's
 * status.
 */
export const useEmojiPicker = (channel?: Channel, kind: 'emoji' | 'reaction' = 'emoji') => {
  const guilds = useUsableEmojis(channel);
  const skinTone = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'skinTone'));

  const collapsedSections = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'emojiPickerCollapsedSections');
  });

  const frecency = useClientStore('userSettings', (state) => state.frecency);
  const favoriteEmojis = useMemo(() => getFavorites(frecency, 'emoji').map(toEmojiReference), [frecency]);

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
    favoriteEmojis,
    collapsedSections,
    diversitySurrogate: skinTone,
    onAddEmoji: notBuiltYet,
    onToggleFavorite: toggleFavoriteEmoji,
    renderEmojiMenu,
    onCollapsedSectionsChange: (ids: string[]) => client.settings.set('emojiPickerCollapsedSections', ids),
    onDiversitySurrogateChange: (modifier: string) => client.settings.set('skinTone', modifier),
  };
};
