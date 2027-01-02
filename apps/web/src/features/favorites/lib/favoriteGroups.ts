import {
  ChannelType,
  isCategory,
  isThread,
  isVocal,
  NotificationLevel,
  type Channel,
  type ChannelGroup,
  type ChannelOverride,
  type FavoriteChannel,
  type GuildSettings,
} from '@discord/core';
import { DIRECT_MESSAGES, FAVORITES } from '@/shared/lib/routes';

const toCategory = ({ id, nickname, position }: FavoriteChannel): Channel => ({
  id,
  name: nickname ?? '',
  type: ChannelType.GuildCategory,
  position,
  guild_id: FAVORITES,
});

/** The channel with its name and place on the Favorites page. DMs keep their name. */
const toFavorite = (channel: Channel, { nickname, position, parentId }: FavoriteChannel): Channel => ({
  ...channel,
  name: channel.type === ChannelType.DM ? channel.name : (nickname ?? channel.name),
  position,
  parent_id: parentId,
});

/** What the Favorites page shows, in order. Voice channels are always under the others. */
export const groupFavorites = (favorites: FavoriteChannel[], channels: Channel[]): ChannelGroup[] => {
  const byId = new Map(channels.map((channel) => [channel.id, channel]));
  const categories = favorites.filter((favorite) => favorite.isCategory);
  const categoryIds = new Set(categories.map(({ id }) => id));

  const shown = favorites.flatMap((favorite) => {
    const channel = byId.get(favorite.id);
    const parentId = favorite.parentId && categoryIds.has(favorite.parentId) ? favorite.parentId : null;

    return channel && !favorite.isCategory ? [toFavorite(channel, { ...favorite, parentId })] : [];
  });

  const byParent = Map.groupBy(shown, ({ parent_id: parentId }) => parentId ?? null);

  return [null, ...categories.map(toCategory)].map((category) => {
    const own = byParent.get(category?.id ?? null) ?? [];

    return { category, channels: [...own.filter((item) => !isVocal(item)), ...own.filter(isVocal)] };
  });
};

/**
 * What's muted and closed there, in the form of a server's settings. Only the channel itself counts, not what it's in
 * on its server, and pins of the server don't either.
 */
export const createFavoriteSettings = (
  groups: ChannelGroup[],
  favorites: FavoriteChannel[],
  settings: Record<string, GuildSettings>,
): GuildSettings => {
  const collapsed = new Set(favorites.filter(({ isCollapsed }) => isCollapsed).map(({ id }) => id));
  const channels = groups.flatMap((group) => (group.category ? [group.category, ...group.channels] : group.channels));

  const overrides = channels.flatMap((channel): ChannelOverride[] => {
    const own = settings[channel.guild_id ?? DIRECT_MESSAGES]?.channel_overrides[channel.id];

    if (isCategory(channel)) {
      return [
        {
          channel_id: channel.id,
          muted: false,
          collapsed: collapsed.has(channel.id),
          message_notifications: NotificationLevel.Inherit,
        },
      ];
    }

    return own && !isThread(channel) ? [{ ...own, flags: 0 }] : [];
  });

  return {
    guild_id: FAVORITES,
    muted: false,
    channel_overrides: Object.fromEntries(overrides.map((override) => [override.channel_id, override])),
    message_notifications: NotificationLevel.Inherit,
    suppress_everyone: false,
    suppress_roles: false,
    hide_muted_channels: false,
  };
};
