import type { Channel, GuildSettings, Mutable } from '@core/types';

/** Timed mutes stay marked as muted after they end. */
export const isMuted = (settings: Mutable | undefined) => {
  if (!settings?.muted) {
    return false;
  }

  const end = settings.mute_config?.end_time;

  return !end || Date.parse(end) > Date.now();
};

export const getOverride = (settings: GuildSettings | undefined, channelId: string | null | undefined) => {
  return settings?.channel_overrides.find((override) => override.channel_id === channelId);
};

/** The channel itself or its category, but not the whole server. */
export const isChannelMuted = (channel: Channel, settings: GuildSettings | undefined) => {
  return isMuted(getOverride(settings, channel.id)) || isMuted(getOverride(settings, channel.parent_id));
};
