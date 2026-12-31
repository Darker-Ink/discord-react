import { ChannelType, GuildFeature, Permissions, type Guild } from '@discord-react/core';
import {
  AnalyticsIcon,
  AppsIcon,
  BellIcon,
  CalendarPlusIcon,
  CirclePlusIcon,
  DoorExitIcon,
  FolderPlusIcon,
  GroupPlusIcon,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  PencilIcon,
  SettingsIcon,
  ShieldIcon,
} from 'discord-mana';
import { openCreateChannel } from '@/features/channels';
import { openCreateEvent } from '@/features/events';
import { openLeaveServer, openNotificationSettings, openPrivacySettings } from '@/features/guilds';
import { openInvite } from '@/features/invites';
import { openNickname } from '@/features/users/lib/openNickname';
import { useCurrentUser, useGuildSettings } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';
import { GUILD_SETTINGS_PERMISSIONS } from '@/shared/lib/guildSettingsPermissions';

interface HeaderMenuProps {
  guild: Guild;
  onClose: () => void;
}

/** Opens from the name of the server. Items without an action don't do anything yet. */
export const HeaderMenu = ({ guild, onClose }: HeaderMenuProps) => {
  const { can, canAny } = useGuildPermissions(guild.id);
  const userId = useCurrentUser()?.id ?? '';
  const areMutedHidden = useGuildSettings(guild.id)?.hide_muted_channels ?? false;
  const isCommunity = guild.features.includes(GuildFeature.Community);

  return (
    <Menu navId="guild-header-menu" variant="fixed" aria-label="Server Actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem id="invite" label="Invite to Server" icon={GroupPlusIcon} action={() => openInvite(guild.id)} />

        {canAny(...GUILD_SETTINGS_PERMISSIONS) && (
          <MenuItem id="settings" label="Server Settings" icon={SettingsIcon} />
        )}

        {isCommunity && can(Permissions.ViewGuildInsights) && (
          <MenuItem id="insights" label="Server Insights" icon={AnalyticsIcon} />
        )}

        {can(Permissions.ManageChannels) && (
          <MenuItem
            id="create-channel"
            label="Create Channel"
            icon={CirclePlusIcon}
            action={() => openCreateChannel(guild.id)}
          />
        )}

        {can(Permissions.ManageChannels) && (
          <MenuItem
            id="create-category"
            label="Create Category"
            icon={FolderPlusIcon}
            action={() => openCreateChannel(guild.id, { type: ChannelType.GuildCategory })}
          />
        )}

        {can(Permissions.CreateEvents) && (
          <MenuItem
            id="create-event"
            label="Create Event"
            icon={CalendarPlusIcon}
            action={() => openCreateEvent(guild.id)}
          />
        )}

        <MenuItem id="app-directory" label="App Directory" icon={AppsIcon} />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="notifications"
          label="Notification Settings"
          icon={BellIcon}
          action={() => openNotificationSettings(guild.id)}
        />

        <MenuItem
          id="privacy"
          label="Privacy Settings"
          icon={ShieldIcon}
          action={() => openPrivacySettings(guild.id)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="profile"
          label="Edit Per-server Profile"
          icon={PencilIcon}
          action={() => openNickname(guild.id, userId)}
        />

        <MenuCheckboxItem
          id="hide-muted"
          label="Hide Muted Channels"
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guild.id, !areMutedHidden)}
        />
      </MenuGroup>

      <MenuGroup>
        {userId !== guild.owner_id && (
          <MenuItem
            id="leave"
            label="Leave Server"
            color="danger"
            icon={DoorExitIcon}
            action={() => openLeaveServer(guild.id)}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};
