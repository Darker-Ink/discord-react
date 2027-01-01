import type { Channel } from '@discord/core';
import { useActiveThreads } from '@/features/threads';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The open threads of a channel that aren't in the channel list, the latest first. */
export const useMoreThreads = (channel: Channel) => {
  const { all } = useActiveThreads(channel.id);

  return useClientStore('readStates', () => {
    return all.filter((thread) => !client.forums.isRelevantThread(thread) && client.permissions.canView(thread));
  });
};
