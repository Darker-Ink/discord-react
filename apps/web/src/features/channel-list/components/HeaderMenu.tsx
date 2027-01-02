import { getIncidents, GuildFeature, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AnalyticsIcon,
  AppsIcon,
  BellIcon,
  BoostGemIcon,
  CalendarPlusIcon,
  ChatIcon,
  DoorExitIcon,
  GroupPlusIcon,
  GuildTagChip,
  LinkIcon,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  PencilIcon,
  SettingsIcon,
  ShieldIcon,
} from 'discord-mana';
import { openBoosts } from '@/features/boosts';
import { renderCreateChannelItems } from '@/features/channels';
import { openApps } from '@/features/discovery';
import { openCreateEvent } from '@/features/events';
import {
  guildModals,
  openLeaveServer,
  openNotificationSettings,
  openPrivacySettings,
  openServerTag,
} from '@/features/guilds';
import { openInvite } from '@/features/invites';
import { getLinkedRoles, linkedRoleModals } from '@/features/linked-roles';
import { MODERATOR_PERMISSIONS } from '@/features/members/lib/membersPage';
import { openServerSettings } from '@/features/server-settings';
import { threadModals, useActiveThreads } from '@/features/threads';
import { editProfile } from '@/features/user-profile';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser, useGuildSettings } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';
import { GUILD_SETTINGS_PERMISSIONS } from '@/shared/lib/guildSettingsPermissions';
import { renderAllChannelsItem } from '@/shared/lib/renderAllChannelsItem';
import { renderSecurityItem } from '@/shared/lib/renderSecurityItem';
import { renderServerInfoItem } from '@/shared/lib/renderServerInfoItem';

interface HeaderMenuProps {
  guild: Guild;
  onClose: () => void;
}

/** Opens from the name of the server. Items without an action don't do anything yet. */
export const HeaderMenu = ({ guild, onClose }: HeaderMenuProps) => {
  const { can, canAny } = useGuildPermissions(guild.id);
  const userId = useCurrentUser()?.id ?? '';
  const settings = useGuildSettings(guild.id);
  const areMutedHidden = settings?.hide_muted_channels ?? false;
  const incidents = getIncidents(guild);
  const { tag, badge } = guild.profile ?? {};
  const hasThreads = useActiveThreads({ guildId: guild.id }).all.length > 0;
  const isDeveloper = useDeveloperMode();
  const isCommunity = guild.features.includes(GuildFeature.Community);

  return (
    <Menu
      navId="guild-header-menu"
      variant="fixed"
      aria-label={intl.string(t.GUILD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {tag && guild.features.includes(GuildFeature.GuildTags) && (
          <MenuItem
            id="server-tag"
            label={intl.string(t.GUILD_SETTINGS_TAGS_TITLE)}
            icon={<GuildTagChip guildId={guild.id} guildTag={tag} guildBadge={badge} inline={false} />}
            action={() => openServerTag(guild)}
          />
        )}

        <MenuItem
          id="boost"
          label={intl.string(t.PREMIUM_GUILD_HEADER_DROPDOWN_NITRO_SERVER_SUBSCRIBE)}
          icon={BoostGemIcon}
          action={() => openBoosts(guild.id)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="invite"
          label={intl.string(t.INVITE_TO_SERVER)}
          icon={GroupPlusIcon}
          action={() => openInvite(guild.id)}
        />

        {canAny(...GUILD_SETTINGS_PERMISSIONS) && (
          <MenuItem
            id="settings"
            label={intl.string(t.SERVER_SETTINGS)}
            icon={SettingsIcon}
            action={() => openServerSettings(guild.id)}
          />
        )}

        {isCommunity && can(Permissions.ViewGuildInsights) && (
          <MenuItem
            id="insights"
            label={intl.string(t.SERVER_INSIGHTS)}
            icon={AnalyticsIcon}
            action={() => openServerSettings(guild.id, 'insights')}
          />
        )}

        {renderCreateChannelItems(guild.id, can, { hasIcons: true })}

        {can(Permissions.CreateEvents) && (
          <MenuItem
            id="create-event"
            label={intl.string(t.SCHEDULE_EVENT)}
            icon={CalendarPlusIcon}
            action={() => openCreateEvent(guild.id)}
          />
        )}

        {can(Permissions.ManageThreads) && hasThreads && (
          <MenuItem
            id="active-threads"
            label={intl.string(t.ACTIVE_THREADS)}
            icon={ChatIcon}
            action={() => void threadModals.active.open({ guildId: guild.id })}
          />
        )}

        <MenuItem id="app-directory" label={intl.string(t.APP_DIRECTORY)} icon={AppsIcon} action={openApps} />

        {getLinkedRoles(guild).length > 0 && (
          <MenuItem
            id="linked-roles"
            label={intl.string(t.CONNECTIONS_ROLES_CHANNEL_NAME)}
            icon={LinkIcon}
            action={() => void linkedRoleModals.list.open({ guildId: guild.id })}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {renderAllChannelsItem(guild, settings)}

        <MenuItem
          id="notifications"
          label={intl.string(t.NOTIFICATION_SETTINGS)}
          icon={BellIcon}
          action={() => openNotificationSettings(guild.id)}
        />

        <MenuItem
          id="privacy"
          label={intl.string(t.PRIVACY_SETTINGS)}
          icon={ShieldIcon}
          action={() => openPrivacySettings(guild.id)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="profile"
          label={intl.string(t.CHANGE_IDENTITY)}
          icon={PencilIcon}
          action={() => editProfile(guild.id)}
        />

        <MenuCheckboxItem
          id="hide-muted"
          label={intl.string(t.HIDE_MUTED_CHANNELS)}
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guild.id, !areMutedHidden)}
        />
      </MenuGroup>

      <MenuGroup>
        {renderSecurityItem(guild, canAny, { hasIcon: true })}

        {isCommunity && canAny(...MODERATOR_PERMISSIONS) && !incidents?.hasRaid && !incidents?.hasDmSpam && (
          <MenuItem
            id="report-raid"
            label={intl.string(t.GUILD_REPORT_RAID_BUTTON_TITLE)}
            color="danger"
            icon={ShieldIcon}
            action={() => guildModals.reportRaid.open({ guildId: guild.id })}
          />
        )}

        {userId !== guild.owner_id && (
          <MenuItem
            id="leave"
            label={intl.string(t.LEAVE_SERVER)}
            color="danger"
            icon={DoorExitIcon}
            action={() => openLeaveServer(guild.id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>{isDeveloper && renderServerInfoItem(guild)}</MenuGroup>
    </Menu>
  );
};
