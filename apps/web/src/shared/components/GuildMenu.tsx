import { GuildFeature, isMuted, isOptInEnabled, NotificationLevel, Permissions } from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import type { ReactNode } from 'react';
import { renderCreateChannelItems } from '@/features/channels';
import { openCreateEvent } from '@/features/events';
import { openLeaveServer, openNotificationSettings, openPrivacySettings } from '@/features/guilds';
import { openInvite } from '@/features/invites';
import { openNickname } from '@/features/users/lib/openNickname';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser, useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { useHasUnreads } from '@/shared/hooks/useHasUnreads';
import { client } from '@/shared/lib/client';
import { GUILD_SETTINGS_PERMISSIONS } from '@/shared/lib/guildSettingsPermissions';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderGuildSettingsItem } from '@/shared/lib/renderGuildSettingsItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';
import { renderNotificationSwitches } from '@/shared/lib/renderNotificationSwitches';

interface GuildMenuProps {
  guildId: string;
  onClose: () => void;

  /** More menu items, for the place it's opened from. */
  children?: ReactNode;
}

/** What the user can do with a server. Without an action, it doesn't exist yet. */
export const GuildMenu = ({ guildId, onClose, children }: GuildMenuProps) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const hasUnreads = useHasUnreads([guildId]);
  const { can, canAny } = useGuildPermissions(guildId);
  const userId = useCurrentUser()?.id;
  const isDeveloper = useDeveloperMode();

  if (!guild) {
    return null;
  }

  const areMutedHidden = settings?.hide_muted_channels ?? false;
  const areAllShown = !isOptInEnabled(settings);
  const level = settings?.message_notifications ?? NotificationLevel.Inherit;

  return (
    <Menu navId="guild-menu" aria-label={`${guild.name} actions`} onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={!hasUnreads}
          action={() => void client.readStates.markGuildsRead([guildId])}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="invite" label="Invite to Server" action={() => openInvite(guildId)} />
      </MenuGroup>

      <MenuGroup>
        {renderMuteItem({
          target: 'server',
          settings,
          onChange: (muted, duration) => void client.guilds.setMuted(guildId, muted, duration),
        })}

        {renderNotificationItem({
          level: level === NotificationLevel.Inherit ? guild.default_message_notifications : level,
          onChange: (next) => void client.guilds.setNotificationLevel(guildId, next),
          showsLevel: !isMuted(settings),
          switches: renderNotificationSwitches(guildId, settings),
          onOpenSettings: () => openNotificationSettings(guildId),
        })}

        <MenuCheckboxItem
          id="hide-muted"
          label="Hide Muted Channels"
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guildId, !areMutedHidden)}
        />

        {guild.features.includes(GuildFeature.Community) && (
          <MenuCheckboxItem
            id="show-all"
            label="Show All Channels"
            checked={areAllShown}
            action={() => void client.guilds.setAllChannelsShown(guildId, !areAllShown)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {canAny(...GUILD_SETTINGS_PERMISSIONS) && renderGuildSettingsItem(guild, canAny)}
        <MenuItem id="privacy" label="Privacy Settings" action={() => openPrivacySettings(guildId)} />
        <MenuItem id="profile" label="Edit Per-server Profile" action={() => openNickname(guildId, userId ?? '')} />
      </MenuGroup>

      <MenuGroup>
        {renderCreateChannelItems(guildId, can)}

        {can(Permissions.CreateEvents) && (
          <MenuItem id="create-event" label="Create Event" action={() => openCreateEvent(guildId)} />
        )}
      </MenuGroup>

      <MenuGroup>{children}</MenuGroup>

      <MenuGroup>
        {guild.owner_id !== userId && (
          <MenuItem id="leave" label="Leave Server" color="danger" action={() => openLeaveServer(guildId)} />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderCopyItem('Copy Server ID', guildId)}</MenuGroup>
    </Menu>
  );
};
