import {
  getInheritedNotificationLevel,
  getOverride,
  NotificationLevel,
  Permissions,
  type Channel,
} from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { moveChannel, openDeleteChannel } from '@/features/channels';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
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

/** What the user can do with a category. There are no settings to edit yet. */
export const CategoryMenu = ({ category, guildId, onClose }: CategoryMenuProps) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const isDeveloper = useDeveloperMode();
  const canManage = usePermissions(category.id).can(Permissions.ManageChannels);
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
          action={() => void client.readStates.markRead(category.id)}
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
          target: 'category',
          settings: override,
          onChange: (muted, duration) => void client.guilds.setChannelMuted(guildId, category.id, muted, duration),
        })}

        {renderNotificationItem({
          level: override?.message_notifications ?? NotificationLevel.Inherit,
          inheritedLabel: 'Use Server Default',
          inheritedLevel: guild && getInheritedNotificationLevel(category, settings, guild),
          onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, category.id, level),
        })}
      </MenuGroup>

      <MenuGroup>
        {canManage && (
          <MenuItem id="move" label="Move to...">
            <MenuItem
              id="move-first"
              label="First in List"
              disabled={categoryIds[0] === category.id}
              action={() => moveChannel(category, 'first')}
            />

            <MenuItem
              id="move-last"
              label="Last in List"
              disabled={categoryIds.at(-1) === category.id}
              action={() => moveChannel(category, 'last')}
            />
          </MenuItem>
        )}
      </MenuGroup>

      <MenuGroup>
        {canManage && <MenuItem id="edit" label="Edit Category" />}

        {canManage && (
          <MenuItem id="delete" label="Delete Category" color="danger" action={() => openDeleteChannel(category)} />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem('Copy Channel ID', category.id)}</MenuGroup>
    </Menu>
  );
};
