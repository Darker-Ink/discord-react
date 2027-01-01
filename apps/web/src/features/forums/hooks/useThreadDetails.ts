import type { Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** A thread with what changes all the time, which is kept somewhere else. */
export const useThreadDetails = (thread: Channel) => {
  const { id } = thread;
  const count = useClientStore('messagePreviews', ({ counts }) => counts[id] ?? 0);
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(id)?.latestId ?? id);

  return useMemo(() => ({ ...thread, message_count: count, last_message_id: latestId }), [thread, count, latestId]);
};
