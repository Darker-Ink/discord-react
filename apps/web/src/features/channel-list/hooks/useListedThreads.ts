import { isActiveThread, isThread, type Channel } from '@discord/core';
import { useEffect, useMemo, useReducer } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const MINUTE = 60_000;

/** Threads leave the list when nothing happened in them for a while, and nothing says when that is. */
const useRenderEveryMinute = () => {
  const [, render] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    const timer = setInterval(render, MINUTE);

    return () => clearInterval(timer);
  }, []);
};

/** The threads in the channel list, and the channels that have any. */
export const useListedThreads = (guildId: string, selectedId: string | null) => {
  useRenderEveryMinute();

  const all = useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).filter((channel) => {
      return isThread(channel) && (isActiveThread(channel) || channel.id === selectedId);
    });
  });

  const threads = useClientStore('readStates', (): Channel[] => {
    return all.filter((thread) => thread.id === selectedId || client.forums.isRelevantThread(thread));
  });

  const parentIds = useMemo(
    () => new Set(all.filter(isActiveThread).map(({ parent_id: parentId }) => parentId)),
    [all],
  );

  return { threads, parentIds };
};
