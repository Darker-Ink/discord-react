import { getRaidAlertSettings, NotificationFlags, Permissions } from '@discord/core';
import { guildModals } from '@/features/guilds/modals';
import { client } from '@/shared/lib/client';
import { getGuild, getGuildChannels } from '@/shared/lib/guildData';
import { toNotificationSettings } from './notificationSettings';

/** Who has any of these can do something about a raid. */
const RAID_PERMISSIONS = [
  Permissions.BanMembers,
  Permissions.KickMembers,
  Permissions.ModerateMembers,
  Permissions.ManageGuild,
];

export const openNotificationSettings = (guildId: string) => {
  const guild = getGuild(guildId);

  if (!guild) {
    return;
  }

  const { guildSettings, userSettings } = client.stores;
  const { settings, accountFlags } = guildSettings.getState();
  const handlesRaids = RAID_PERMISSIONS.some((permission) => client.permissions.canInGuild(guildId, permission));

  void guildModals.notificationSettings.open({
    guild,
    memberCount: guild.member_count,
    channels: getGuildChannels(guildId),
    settings: toNotificationSettings(settings[guildId], guild),
    hasUnreadSettings: (accountFlags & NotificationFlags.UseNewNotifications) !== 0,
    raidAlerts: handlesRaids ? getRaidAlertSettings(userSettings.getState().settings, guildId) : undefined,
    onRaidAlertsChange: (raidAlerts) => client.settings.setRaidAlerts(guildId, raidAlerts),
  });
};
