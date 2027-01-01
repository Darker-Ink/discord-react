import {
  ChannelFlags,
  ChannelType,
  ClientGuildFeature,
  hasGuildFeature,
  type Channel,
  type ChannelGroup,
  type Guild,
} from '@discord/core';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';

const isMatch = ({ name, topic }: Channel, query: string) => {
  return isFuzzyMatch(query, name ?? '') || Boolean(topic?.toLowerCase().includes(query.toLowerCase()));
};

/** Resources are in the server guide, and nobody can follow a hub's directory. */
const canBeFollowed = ({ type, flags = 0 }: Channel, guild: Guild) => {
  const isResource =
    hasGuildFeature(guild, ClientGuildFeature.GuildServerGuide) && (flags & ChannelFlags.IsGuildResourceChannel) !== 0;

  return type !== ChannelType.GuildDirectory && !isResource;
};

export const searchChannels = (groups: ChannelGroup[], guild: Guild, query: string) => {
  return groups
    .map((group) => ({
      ...group,
      channels: group.channels.filter((channel) => canBeFollowed(channel, guild) && isMatch(channel, query)),
    }))
    .filter(({ category, channels }) => channels.length > 0 || (category !== null && !query));
};
