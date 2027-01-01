import { getUserSetting, type Channel } from '@discord/core';
import type { EmojiPickerProps } from 'discord-mana';
import { useMemo } from 'react';
import { addEmoji } from '@/features/server-settings';
import { EmojiMenu } from '@/shared/components/EmojiButton/EmojiMenu';
import { client } from '@/shared/lib/client';
import { DEFAULT_CHAT_EMOJIS, DEFAULT_REACTIONS, toEmojiReference, toggleFavoriteEmoji } from '@/shared/lib/emojiUsage';
import { useClientStore } from './useClientStore';
import { useFavoriteKeys } from './useFavoriteKeys';
import { useFrequentKeys } from './useFrequentKeys';
import { useEmojiGuilds } from './useEmojiGuilds';

const MAX_FREQUENT = 42;

const renderEmojiMenu: EmojiPickerProps['renderEmojiMenu'] = (emoji, menu) => <EmojiMenu emoji={emoji} {...menu} />;

/**
 * Give it to an `EmojiPicker`, or to a `ChannelTextArea` as `emojiPickerProps`. Without a channel it's for the user's
 * status.
 */
export const useEmojiPicker = (channel?: Channel, kind: 'emoji' | 'reaction' = 'emoji') => {
  const guilds = useEmojiGuilds(channel);
  const skinTone = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'skinTone'));

  const collapsedSections = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'emojiPickerCollapsedSections');
  });

  const favoriteKeys = useFavoriteKeys('emoji');
  const favoriteEmojis = useMemo(() => favoriteKeys.map(toEmojiReference), [favoriteKeys]);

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
    onAddEmoji: (closePicker: () => void) => addEmoji({ guildId: channel?.guild_id, onChoose: closePicker }),
    onToggleFavorite: toggleFavoriteEmoji,
    renderEmojiMenu,
    onCollapsedSectionsChange: (ids: string[]) => client.settings.set('emojiPickerCollapsedSections', ids),
    onDiversitySurrogateChange: (modifier: string) => client.settings.set('skinTone', modifier),
  };
};
