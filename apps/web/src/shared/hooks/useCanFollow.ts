import { ChannelType, GuildFeature, type Channel } from '@discord/core';
import { useCanSend } from './useCanSend';
import { useGuild } from './useEntities';

/** Whether it's an announcement channel that the user only reads, so that its messages could go to their own server. */
export const useCanFollow = (channel: Channel) => {
  const guild = useGuild(channel.guild_id);
  const canSend = useCanSend(channel);

  return (
    channel.type === ChannelType.GuildAnnouncement && !canSend && Boolean(guild?.features.includes(GuildFeature.News))
  );
};
