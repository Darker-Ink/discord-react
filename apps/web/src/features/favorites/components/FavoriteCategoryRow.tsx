import type { ChannelGroup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { CategoryTitle } from '@/features/channel-list/components/CategoryTitle';
import type { CategoryItem } from '@/features/channel-list/lib/listItems';
import { openAddFavorites, openRenameFavorite, removeFavorite } from '@/features/favorites/lib/favorites';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';

interface FavoriteCategoryProps extends CategoryItem {
  group: ChannelGroup | undefined;
}

const FavoriteCategoryMenu = ({ channel, group, onClose }: FavoriteCategoryProps & { onClose: () => void }) => {
  const isDeveloper = useDeveloperMode();

  const unreadIds = useClientStore('readStates', ({ readStates }) => {
    return (group?.channels ?? [])
      .filter((item) => client.unreads.needsRead(item, readStates.get(item.id)))
      .map(({ id }) => id);
  });

  return (
    <Menu
      navId="favorite-category-menu"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={unreadIds.length === 0}
          action={() => unreadIds.forEach((id) => void client.readStates.markRead(id))}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="add"
          label={intl.string(t.FAVORITES_GUILD_ADD_TO_CATEGORY)}
          action={() => openAddFavorites(channel.id)}
        />

        <MenuItem
          id="rename"
          label={intl.string(t.FAVORITES_RENAME_CATEGORY)}
          action={() => openRenameFavorite(channel, channel.name ?? null)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="remove"
          label={intl.string(t.DELETE_FAVORITES_CATEGORY_CONFIRM)}
          subtext={intl.string(t.DELETE_CATEGORY_SUBTEXT)}
          color="danger"
          action={() => removeFavorite(channel, true)}
        />
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem(intl.string(t.COPY_ID_CATEGORY), channel.id)}</MenuGroup>
    </Menu>
  );
};

/** A category on the Favorites page. */
export const FavoriteCategoryRow = ({ height, ...item }: FavoriteCategoryProps & { height: number }) => {
  const { channel, isCollapsed, isMuted } = item;

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <FavoriteCategoryMenu {...item} onClose={onClose} />
  ));

  return (
    <>
      <CategoryTitle
        channel={channel}
        isCollapsed={isCollapsed}
        isMuted={isMuted}
        height={height}
        onToggle={() => client.settings.setFavoritesCollapsed([channel.id], !isCollapsed)}
        onContextMenu={openContextMenu}
        onAdd={() => openAddFavorites(channel.id)}
        addLabel={intl.string(t.FAVORITES_GUILD_ADD_TO_CATEGORY)}
      />

      {contextMenu}
    </>
  );
};
