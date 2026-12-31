import { GuildFeature, Permissions, type Guild } from '@discord-react/core';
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
  const isOwner = useCurrentUser()?.id === guild.owner_id;
  const areMutedHidden = useGuildSettings(guild.id)?.hide_muted_channels ?? false;
  const isCommunity = guild.features.includes(GuildFeature.Community);

  return (
    <Menu navId="guild-header-menu" variant="fixed" aria-label="Server Actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        {can(Permissions.CreateInstantInvite) && <MenuItem id="invite" label="Invite to Server" icon={GroupPlusIcon} />}

        {canAny(...GUILD_SETTINGS_PERMISSIONS) && (
          <MenuItem id="settings" label="Server Settings" icon={SettingsIcon} />
        )}

        {isCommunity && can(Permissions.ViewGuildInsights) && (
          <MenuItem id="insights" label="Server Insights" icon={AnalyticsIcon} />
        )}

        {can(Permissions.ManageChannels) && (
          <MenuItem id="create-channel" label="Create Channel" icon={CirclePlusIcon} />
        )}

        {can(Permissions.ManageChannels) && (
          <MenuItem id="create-category" label="Create Category" icon={FolderPlusIcon} />
        )}

        {can(Permissions.CreateEvents) && <MenuItem id="create-event" label="Create Event" icon={CalendarPlusIcon} />}
        <MenuItem id="app-directory" label="App Directory" icon={AppsIcon} />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="notifications" label="Notification Settings" icon={BellIcon} />
        <MenuItem id="privacy" label="Privacy Settings" icon={ShieldIcon} />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="profile" label="Edit Per-server Profile" icon={PencilIcon} />

        <MenuCheckboxItem
          id="hide-muted"
          label="Hide Muted Channels"
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guild.id, !areMutedHidden)}
        />
      </MenuGroup>

      <MenuGroup>
        {!isOwner && <MenuItem id="leave" label="Leave Server" color="danger" icon={DoorExitIcon} />}
      </MenuGroup>
    </Menu>
  );
};
