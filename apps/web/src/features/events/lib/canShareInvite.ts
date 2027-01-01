import { Permissions } from '@discord/core';
import { isPrivateChannel } from '@/shared/lib/channels';
import { canInGuild, getChannel, getGuild } from '@/shared/lib/guildData';
import type { ScheduledEvent } from './types';

/** Whether people can be invited to the event. Otherwise its link can only be copied. */
export const canShareInvite = ({ guild_id: guildId, channel_id: channelId }: ScheduledEvent) => {
  const guild = getGuild(guildId);
  const channel = getChannel(channelId);

  return (
    guild !== undefined &&
    channel !== undefined &&
    !isPrivateChannel(channel) &&
    (Boolean(guild.vanity_url_code) || canInGuild(guild, Permissions.CreateInstantInvite, channel))
  );
};
