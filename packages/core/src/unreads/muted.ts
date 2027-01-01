import type { Channel, GuildSettings, Mutable } from '@core/types';

/** Timed mutes stay marked as muted after they end. */
export const isMuted = (settings: Partial<Mutable> | undefined) => {
  if (!settings?.muted) {
    return false;
  }

  const end = settings.mute_config?.end_time;

  return !end || Date.parse(end) > Date.now();
};

export const getOverride = (settings: GuildSettings | undefined, channelId: string | null | undefined) => {
  return settings?.channel_overrides[channelId ?? ''];
};

/** The channel itself or what it's in, but not the whole server. */
export const isChannelMuted = ({ id, parent_id: parentId, member }: Channel, settings: GuildSettings | undefined) => {
  return isMuted(member) || isMuted(getOverride(settings, id)) || isMuted(getOverride(settings, parentId));
};
