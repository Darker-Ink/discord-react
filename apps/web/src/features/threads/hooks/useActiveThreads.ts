import { compareSnowflakes, isActiveThread } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';

/** The threads of a channel that aren't archived, the latest first. */
export const useActiveThreads = (channelId: string) => {
  const guildId = useChannel(channelId)?.guild_id ?? '';

  const threads = useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).filter((channel) => {
      return channel.parent_id === channelId && isActiveThread(channel);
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
