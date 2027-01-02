import { compareSnowflakes, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

const NO_CHANNELS: Record<string, Channel> = {};

/** The channels of a server that are linked to a game's chat. */
export const useLinkedChannels = (guildId: string) => {
  const channels = useClientStore('channels', ({ byGuild }) => byGuild[guildId] ?? NO_CHANNELS);

  return useMemo(() => {
    return Object.values(channels)
      .filter((channel) => channel.linked_lobby)
      .toSorted((a, b) => compareSnowflakes(a.id, b.id));
  }, [channels]);
};
