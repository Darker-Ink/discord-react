import { canViewChannel, groupChannels, isCategory, type Channel, type ChannelGroup } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from './useClientStore';
import { useCurrentUser, useGuild, useMember } from './useEntities';

const isShown = ({ category, channels }: ChannelGroup) => category === null || channels.length > 0;

/** The channels of a server that the user can see, in order. Threads aren't in it. */
export const useChannelGroups = (guildId: string | null): ChannelGroup[] => {
  const guild = useGuild(guildId);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, userId);

  const channels = useClientStore('channels', (state): Channel[] => {
    return guildId ? Object.values(state.channels).filter((channel) => channel.guild_id === guildId) : [];
  });

  return useMemo(() => {
    if (!guild) {
      return [];
    }

    // An empty category is only useful to someone who can fill it.
    const visible = channels.filter((channel) => isCategory(channel) || canViewChannel(guild, channel, member, userId));

    return groupChannels(visible).filter(isShown);
  }, [guild, channels, member, userId]);
};
