import { ClientGuildFeature, GuildFeature, type Guild } from '@discord/core';
import { changeFeature, hasFeature, saveOrTell } from './saveSafety';

const isCommunity = (guild: Guild) => hasFeature(guild, GuildFeature.Community);

/** Communities have them from the start. */
export const hasRaidAlerts = (guild: Guild) => {
  return isCommunity(guild)
    ? !hasFeature(guild, GuildFeature.RaidAlertsDisabled)
    : hasFeature(guild, ClientGuildFeature.NonCommunityRaidAlerts);
};

export const setRaidAlerts = (guild: Guild, isOn: boolean) => {
  const features = isCommunity(guild)
    ? changeFeature(guild, GuildFeature.RaidAlertsDisabled, !isOn)
    : changeFeature(guild, ClientGuildFeature.NonCommunityRaidAlerts, isOn);

  return saveOrTell(guild.id, { features });
};

export const getAlertChannelId = ({ safety_alerts_channel_id, public_updates_channel_id }: Guild) => {
  return safety_alerts_channel_id ?? public_updates_channel_id ?? null;
};
