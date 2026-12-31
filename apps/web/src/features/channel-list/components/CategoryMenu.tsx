import { getOverride, NotificationLevel, type Channel } from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';

interface CategoryMenuProps {
  category: Channel;
  guildId: string;
  onClose: () => void;
}

export const CategoryMenu = ({ category, guildId, onClose }: CategoryMenuProps) => {
  const settings = useGuildSettings(guildId);
  const override = getOverride(settings, category.id);
  const unreadIds = useUnreadIdsInside(guildId, category.id);

  const categoryIds = useChannelGroups(guildId).flatMap((group) => group.category?.id ?? []);
  const isCollapsed = override?.collapsed ?? false;
  const areAllCollapsed = categoryIds.every((id) => getOverride(settings, id)?.collapsed);

  return (
    <Menu navId="category-menu" aria-label="Category actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuCheckboxItem
          id="collapse"
          label="Collapse Category"
          checked={isCollapsed}
          action={() => void client.guilds.setCategoryCollapsed(guildId, category.id, !isCollapsed)}
        />

        <MenuItem
          id="collapse-all"
          label={areAllCollapsed ? 'Expand All Categories' : 'Collapse All Categories'}
          action={() => void client.guilds.setCategoriesCollapsed(guildId, categoryIds, !areAllCollapsed)}
        />
      </MenuGroup>

      <MenuGroup>
        {renderMuteItem({
          name: 'Category',
          settings: override,
          onChange: (muted, duration) => void client.guilds.setChannelMuted(guildId, category.id, muted, duration),
        })}

        {renderNotificationItem({
          level: override?.message_notifications ?? NotificationLevel.Inherit,
          inheritedLabel: 'Use Server Default',
          onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, category.id, level),
        })}
      </MenuGroup>

      <MenuGroup>{renderCopyItem('Copy Channel ID', category.id)}</MenuGroup>
    </Menu>
  );
};
