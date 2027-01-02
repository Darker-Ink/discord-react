import { ChannelType, GuildFeature, type Channel } from '@discord/core';
import { useGuild } from './useEntities';

/** Whether the channel's messages can go to other servers too. */
export const useCanFollow = (channel: Channel) => {
  const guild = useGuild(channel.guild_id);

  return channel.type === ChannelType.GuildAnnouncement && Boolean(guild?.features.includes(GuildFeature.News));
};
