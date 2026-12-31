import { compareSnowflakes, isThread, type Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const byActivity = (a: Channel, b: Channel) => {
  return compareSnowflakes(b.last_message_id ?? b.id, a.last_message_id ?? a.id);
};

/** The threads of a channel that aren't archived, the latest first. */
export const useActiveThreads = (channelId: string) => {
  const threads = useClientStore('channels', ({ channels }) => {
    return Object.values(channels)
      .filter((channel) => {
        return channel.parent_id === channelId && isThread(channel) && !channel.thread_metadata?.archived;
      })
      .sort(byActivity);
  });

  return {
    joined: threads.filter(({ member }) => member),
    others: threads.filter(({ member }) => !member),
  };
};
