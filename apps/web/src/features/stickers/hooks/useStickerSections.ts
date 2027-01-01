import {
  getStickerSlots,
  isPrivateChannel,
  Permissions,
  type Channel,
  type ExpressionLock,
  type Sticker,
} from '@discord/core';
import { useMemo } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import type { StickerSection } from '@/features/stickers/lib/stickerSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFavoriteKeys } from '@/shared/hooks/useFavoriteKeys';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useStickerPacks } from './useStickerPacks';

const MAX_FREQUENT = 20;

/** The user's favorites and what they use the most, then the channel's server, the others, and Discord's packs. */
export const useStickerSections = (
  channel: Channel,
  getLock: (sticker: Sticker) => ExpressionLock | null,
): StickerSection[] => {
  const packs = useStickerPacks();
  const guilds = useOrderedGuilds();
  const favoriteIds = useFavoriteKeys('sticker');
  const frequentIds = useFrequentKeys('sticker');
  const guildStickers = useClientStore('expressions', (state) => state.stickers);
  const packStickers = useClientStore('stickerPacks', (state) => state.stickers);
  const { can: canInChannel } = usePermissions(channel.id);
  const { can } = useGuildPermissions(channel.guild_id ?? '');
  const canAdd = can(Permissions.CreateGuildExpressions);
  const canManage = can(Permissions.ManageGuildExpressions);

  // Discord checks the one for emojis here.
  const showsOthers = isPrivateChannel(channel) || canInChannel(Permissions.UseExternalEmojis);

  return useMemo(() => {
    const isShown = (sticker: Sticker) => getLock(sticker) !== 'unavailable';

    const find = (ids: string[]) => {
      return ids.flatMap((id) => guildStickers[id] ?? packStickers[id] ?? []).filter(isShown);
    };

    const own = guilds.filter(({ id }) => id === channel.guild_id);
    const others = showsOthers ? guilds.filter(({ id }) => id !== channel.guild_id) : [];

    const sections: StickerSection[] = [
      { key: 'FAVORITE', type: 'favorites', stickers: find(favoriteIds) },
      {
        key: 'RECENT',
        type: 'frequent',
        
stickers: find(frequentIds)
          .filter((sticker) => getLock(sticker) !== 'external')
          .slice(0, MAX_FREQUENT),
      },

      ...[...own, ...others].map((guild): StickerSection => {
        const stickers = guild.stickers.filter(isShown);

        return {
          key: guild.id,
          type: 'guild',
          guild,
          stickers,
          isLocked: stickers.length > 0 && stickers.every((sticker) => getLock(sticker) === 'nitro'),
          canAdd:
            guild.id === channel.guild_id &&
            (guild.stickers.length === 0 ? canManage : canAdd && guild.stickers.length < getStickerSlots(guild)),
        };
      }),

      ...(packs ?? []).map((pack): StickerSection => ({
        key: pack.id,
        type: 'pack',
        pack,
        stickers: pack.stickers,
      })),
    ];

    return sections.filter(({ stickers, canAdd: isFillable }) => stickers.length > 0 || isFillable);
  }, [
    packs,
    guilds,
    favoriteIds,
    frequentIds,
    guildStickers,
    packStickers,
    getLock,
    showsOthers,
    channel.guild_id,
    canAdd,
    canManage,
  ]);
};
