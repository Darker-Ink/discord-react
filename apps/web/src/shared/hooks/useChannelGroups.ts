import { groupChannels, isCategory, type Channel, type ChannelGroup } from '@discord-react/core';
import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useAccess } from './useAccess';
import { useClientStore } from './useClientStore';

const isShown = ({ category, channels }: ChannelGroup) => category === null || channels.length > 0;

/** The channels of a server that the user can see, in order. Threads aren't in it. */
export const useChannelGroups = (guildId: string | null): ChannelGroup[] => {
  const access = useAccess(guildId);
  const channels = useClientStore('channels', ({ byGuild }): Record<string, Channel> => byGuild[guildId ?? ''] ?? {});

  return useMemo(() => {
    if (!access.guild) {
      return [];
    }

    // An empty category is only useful to someone who can fill it.
    const visible = Object.values(channels).filter(
      (channel) => isCategory(channel) || client.permissions.canView(channel),
    );

    return groupChannels(visible).filter(isShown);
  }, [access, channels]);
};
