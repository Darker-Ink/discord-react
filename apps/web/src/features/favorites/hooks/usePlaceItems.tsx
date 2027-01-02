import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { useLocation } from 'wouter';
import { useChannelSiblings } from '@/features/channel-list/hooks/useChannelSiblings';
import { useIsInFavorites } from '@/features/channel-list/lib/listPlace';
import { renderMoveItem } from '@/features/channels/lib/renderMoveItem';
import { useFavoriteGroups } from '@/features/favorites/hooks/useFavoriteRows';
import { moveFavorite } from '@/features/favorites/lib/favoriteMover';
import { openRenameFavorite } from '@/features/favorites/lib/favorites';
import { useFavoriteChannels } from '@/shared/hooks/useFavoriteChannels';
import { getChannelPath } from '@/shared/lib/routes';

/** The menu items for a channel's place on the Favorites page. There are none anywhere else. */
export const usePlaceItems = (channel: Channel) => {
  const isInFavorites = useIsInFavorites();
  const [, navigate] = useLocation();
  const groups = useFavoriteGroups();
  const favorite = useFavoriteChannels().find(({ id }) => id === channel.id);

  // It has another category and name there.
  const placed = groups.flatMap(({ channels }) => channels).find(({ id }) => id === channel.id);
  const siblings = useChannelSiblings(placed ?? channel, groups);

  if (!isInFavorites) {
    return {};
  }

  return {
    goToServer: channel.guild_id && (
      <MenuItem
        id="go-to-server"
        label={intl.string(t.FAVORITES_GUILD_GO_TO_SERVER)}
        action={() => navigate(getChannelPath(channel.guild_id, channel.id))}
      />
    ),

    move:
      placed &&
      renderMoveItem({
        channel: placed,
        ...siblings,
        onMove: (place, parentId) => moveFavorite(groups, placed, place, parentId),
      }),

    // DMs are always called like the person in them.
    nickname: favorite && channel.type !== ChannelType.DM && (
      <MenuItem
        id="nickname"
        label={intl.string(t.CHANGE_NICKNAME)}
        action={() => openRenameFavorite(channel, favorite.nickname)}
      />
    ),
  };
};
