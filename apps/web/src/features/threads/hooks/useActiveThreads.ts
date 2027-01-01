import { compareSnowflakes, isActiveThread } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The threads of a server that aren't archived, the latest first. With a channel, only the ones in it. */
export const useActiveThreads = ({ guildId, channelId }: { guildId: string; channelId?: string }) => {
  const threads = useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).filter((channel) => {
      return isActiveThread(channel) && (!channelId || channel.parent_id === channelId);
    });
  });

  const latestIds = useClientStore('readStates', ({ readStates }) => {
    return threads.map(({ id }) => readStates.get(id)?.latestId ?? id);
  });

  return useMemo(() => {
    const sorted = threads
      .map((thread, index) => ({ thread, latestId: latestIds[index] }))
      .sort((a, b) => compareSnowflakes(b.latestId, a.latestId))
      .map(({ thread }) => thread);

    return {
      all: sorted,
      joined: sorted.filter(({ member }) => member),
      others: sorted.filter(({ member }) => !member),
    };
  }, [threads, latestIds]);
};
