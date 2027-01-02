import {
  getInheritedNotificationLevel,
  getOverride,
  isOptInActive,
  NotificationLevel,
  Permissions,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { openChannelSettings } from '@/features/channel-settings';
import { moveChannel, openDeleteChannel } from '@/features/channels';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useIsUnread } from '@/features/channel-list/hooks/useIsUnread';
import { renderPickItem } from '@/features/channel-list/lib/renderPickItem';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';

interface CategoryMenuProps {
  category: Channel;
  guildId: string;
  onClose: () => void;
}

/** What the user can do with a category. */
export const CategoryMenu = ({ category, guildId, onClose }: CategoryMenuProps) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const isDeveloper = useDeveloperMode();
  const canManage = usePermissions(category.id).can(Permissions.ManageChannels);
  const override = getOverride(settings, category.id);
  const isUnread = useIsUnread(category);

  const categoryIds = useChannelGroups(guildId).flatMap((group) => group.category?.id ?? []);
  const isCollapsed = override?.collapsed ?? false;
  const areAllCollapsed = categoryIds.every((id) => getOverride(settings, id)?.collapsed);

  const isOptIn = isOptInActive(guild, settings);

  return (
    <Menu
      navId="category-menu"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={!isUnread}
          action={() => void client.readStates.markRead(category.id)}
        />
      </MenuGroup>

      <MenuGroup>
        {isOptIn && renderPickItem(category, settings)}

        <MenuCheckboxItem
          id="collapse"
          label={intl.string(t.COLLAPSE_CATEGORY)}
          checked={isCollapsed}
          action={() => void client.guilds.setCategoryCollapsed(guildId, category.id, !isCollapsed)}
        />

        {!areAllCollapsed && (
          <MenuItem
            id="collapse-all"
            label={intl.string(t.COLLAPSE_ALL_CATEGORIES)}
            action={() => void client.guilds.setCategoriesCollapsed(guildId, categoryIds, true)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {renderMuteItem({
          target: 'category',
          settings: override,
          onChange: (muted, duration) => void client.guilds.setChannelMuted(guildId, category.id, muted, duration),
        })}

        {renderNotificationItem({
          level: override?.message_notifications ?? NotificationLevel.Inherit,
          inheritedLabel: intl.string(t.FORM_LABEL_DEFAULT),
          inheritedLevel: guild && getInheritedNotificationLevel(category, settings, guild),
          onChange: (level) => void client.guilds.setChannelNotificationLevel(guildId, category.id, level),
        })}
      </MenuGroup>

      <MenuGroup>
        {canManage && !isOptIn && (
          <MenuItem id="move" label={intl.string(t.MOVE_TO_MENU)}>
            <MenuItem
              id="move-first"
              label={intl.string(t.MOVE_TO_LIST_FIRST)}
              disabled={categoryIds[0] === category.id}
              action={() => moveChannel(category, 'first')}
            />

            <MenuItem
              id="move-last"
              label={intl.string(t.MOVE_TO_LIST_LAST)}
              disabled={categoryIds.at(-1) === category.id}
              action={() => moveChannel(category, 'last')}
            />
          </MenuItem>
        )}
      </MenuGroup>

      <MenuGroup>
        {canManage && (
          <MenuItem id="edit" label={intl.string(t.EDIT_CATEGORY)} action={() => openChannelSettings(category.id)} />
        )}

        {canManage && (
          <MenuItem
            id="delete"
            label={intl.string(t.DELETE_CATEGORY)}
            color="danger"
            action={() => void openDeleteChannel(category)}
          />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem(intl.string(t.COPY_ID_CATEGORY), category.id)}</MenuGroup>
    </Menu>
  );
};
