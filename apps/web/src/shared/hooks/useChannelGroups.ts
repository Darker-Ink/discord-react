import { groupChannels, isCategory, Permissions, type Channel, type ChannelGroup } from '@discord/core';
import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useAccess } from './useAccess';
import { useClientStore } from './useClientStore';

/** An empty category is only useful to someone who can fill it. */
const isShown = ({ category, channels }: ChannelGroup) => {
  return (
    category === null || channels.length > 0 || client.permissions.canInChannel(category.id, Permissions.ManageChannels)
  );
};

/** The channels of a server that the user can see, in order. Threads aren't in it. */
export const useChannelGroups = (guildId: string | null): ChannelGroup[] => {
  const access = useAccess(guildId);
  const channels = useClientStore('channels', ({ byGuild }): Record<string, Channel> => byGuild[guildId ?? ''] ?? {});

  return useMemo(() => {
    if (!access.guild) {
      return [];
    }

    const visible = Object.values(channels).filter(
      (channel) => isCategory(channel) || client.permissions.canView(channel),
    );

    return groupChannels(visible).filter(isShown);
  }, [access, channels]);
};
