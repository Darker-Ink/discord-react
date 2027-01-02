import { isPrivateChannel, isThread, isVocal, type ChannelGroup, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FolderPlusIcon, Menu, MenuGroup, MenuItem, PlusMediumIcon } from 'discord-mana';
import { useMemo } from 'react';
import { ChannelRow } from '@/features/channel-list/components/ChannelRow';
import { ChannelScroller } from '@/features/channel-list/components/ChannelScroller';
import { Gap } from '@/features/channel-list/components/Gap';
import { ThreadRow } from '@/features/channel-list/components/ThreadRow';
import { VoiceChannelRow } from '@/features/channel-list/components/VoiceChannelRow';
import { VoiceSummary } from '@/features/channel-list/components/VoiceSummary';
import { VoiceUsers } from '@/features/channel-list/components/VoiceUsers';
import type { ListItem } from '@/features/channel-list/lib/listItems';
import { getReachableIds } from '@/features/channel-list/lib/reachableIds';
import { useFavoriteRows } from '@/features/favorites/hooks/useFavoriteRows';
import { createFavoriteMover } from '@/features/favorites/lib/favoriteMover';
import { openAddFavorites, openCreateFavoriteCategory } from '@/features/favorites/lib/favorites';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePageShortcuts } from '@/shared/hooks/usePageShortcuts';
import { FAVORITES, getChannelPath } from '@/shared/lib/routes';
import { FavoriteCategoryRow } from './FavoriteCategoryRow';
import { FavoriteConversationRow } from './FavoriteConversationRow';

export const AddFavoritesMenu = ({ onClose }: { onClose: () => void }) => (
  <Menu
    variant="fixed"
    navId="favorites-menu"
    aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
    onClose={onClose}
    onSelect={onClose}
  >
    <MenuGroup>
      <MenuItem
        id="add"
        label={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES)}
        icon={PlusMediumIcon}
        action={() => openAddFavorites()}
      />
    </MenuGroup>

    <MenuGroup>
      <MenuItem
        id="create-category"
        label={intl.string(t.CREATE_CATEGORY)}
        icon={FolderPlusIcon}
        action={openCreateFavoriteCategory}
      />
    </MenuGroup>
  </Menu>
);

interface FavoriteListProps {
  groups: ChannelGroup[];
  selectedId: string | null;
}

/** The channels on the Favorites page. */
export const FavoriteList = ({ groups, selectedId }: FavoriteListProps) => {
  const items = useFavoriteRows(groups, selectedId);
  const guilds = useClientStore('guilds', (state): Record<string, Guild | undefined> => state.guilds);
  const connectedId = useClientStore('ownVoice', (state) => state.channelId);
  const mover = useMemo(() => createFavoriteMover(groups), [groups]);
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => <AddFavoritesMenu onClose={onClose} />);

  usePageShortcuts(
    getReachableIds(items, selectedId, connectedId).map((id) => getChannelPath(FAVORITES, id)),
    getChannelPath(FAVORITES, selectedId),
  );

  const renderRow = (item: ListItem, height: number) => {
    const { id } = item;

    switch (item.type) {
      case 'category':
        return (
          <FavoriteCategoryRow
            key={id}
            {...item}
            height={height}
            group={groups.find(({ category }) => category?.id === id)}
          />
        );

      case 'channel': {
        const guild = guilds[item.channel.guild_id ?? ''];
        const props = { ...item, height, isSelected: id === selectedId };

        if (isPrivateChannel(item.channel)) {
          return <FavoriteConversationRow key={id} {...props} />;
        }

        if (!guild) {
          return null;
        }

        return isVocal(item.channel) && !isThread(item.channel) ? (
          <VoiceChannelRow key={id} {...props} guild={guild} openChannelId={selectedId} />
        ) : (
          <ChannelRow key={id} {...props} guild={guild} />
        );
      }

      case 'thread':
        return <ThreadRow key={id} {...item} height={height} isSelected={id === selectedId} />;

      case 'voiceUsers':
        return <VoiceUsers key={id} {...item} height={height} guildId={item.channel.guild_id ?? ''} />;

      case 'voiceSummary':
        return <VoiceSummary key={id} {...item} height={height} />;

      default:
        return <Gap key={id} hasLine={item.type === 'divider'} height={height} />;
    }
  };

  return (
    <>
      <ChannelScroller
        items={items}
        selectedId={selectedId}
        renderRow={renderRow}
        hasFreeRow
        mover={mover}
        onContextMenu={openContextMenu}
      />

      {contextMenu}
    </>
  );
};
