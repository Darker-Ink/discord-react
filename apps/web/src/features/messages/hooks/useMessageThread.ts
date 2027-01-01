import type { Channel, Message } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';

type CountedThread = Channel & { message_count?: number; last_message_id?: string | null };

/** The thread that was made from a message, as it is now. A thread has the id of its message. */
export const useMessageThread = ({ id, channel_id: channelId, thread: sent }: Message) => {
  const channel = useChannel(id);

  // The first message of a post has the id of the post that it's in.
  const known = id === channelId ? undefined : channel;
  const count = useClientStore('messagePreviews', ({ counts }) => counts[id]);
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(id)?.latestId);

  return useMemo(() => {
    const thread: CountedThread | undefined = known ?? (sent as CountedThread | undefined);

    return (
      thread && {
        ...thread,
        message_count: count ?? thread.message_count,
        last_message_id: latestId ?? thread.last_message_id,
      }
    );
  }, [known, sent, count, latestId]);
};
