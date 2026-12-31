import { guildModals } from '@/features/guilds/modals';
import { client } from '@/shared/lib/client';
import { getGuild, getGuildChannels } from '@/shared/lib/guildData';
import { toNotificationSettings } from './notificationSettings';

export const openNotificationSettings = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void guildModals.notificationSettings.open({
      guild,
      memberCount: guild.member_count,
      channels: getGuildChannels(guildId),
      settings: toNotificationSettings(client.stores.guildSettings.getState().settings[guildId], guild),

      // The account's own setting for this isn't in the store yet.
      hasUnreadSettings: false,
    });
  }
};
