import { EMPTY_HISTORY, type History, type HistoryPosition } from '@discord/core';
import { useMemo } from 'react';
import { getPageSize } from '@/features/messages/lib/getPageSize';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const getHistory = (channelId: string): History => {
  return client.stores.messages.getState().histories[channelId] ?? EMPTY_HISTORY;
};

const createLoader = (channelId: string) => {
  let last: { position: HistoryPosition; messageId?: string; limit?: number } = { position: 'latest' };

  const load = (position: HistoryPosition, messageId?: string, limit = getPageSize(position)) => {
    last = { position, messageId, limit };
    void client.messages.load(channelId, position, { messageId, limit });
  };

  const canContinue = ({ isLoaded, isLoading, hasFailed }: History) => isLoaded && !isLoading && !hasFailed;

  return {
    /** As it is now, which can be newer than what was rendered. */
    getHistory: () => getHistory(channelId),

    loadLatest: () => load('latest'),
    loadAround: (messageId: string) => load('around', messageId),

    /** What's around a message where a thread opens. It's only a first page, more comes when it's close to an end. */
    loadStart: (messageId: string) => load('around', messageId, getPageSize('latest')),

    /** Does nothing and returns false at the start of the channel, or after a failure until `retry` works. */
    loadOlder: () => {
      const history = getHistory(channelId);
      const oldest = history.messages.at(0);

      if (!canContinue(history) || !history.hasMoreBefore || !oldest) {
        return false;
      }

      load('before', oldest.id);

      return true;
    },

    loadNewer: () => {
      const history = getHistory(channelId);
      const newest = history.messages.findLast(({ sendState }) => !sendState);

      if (!canContinue(history) || !history.hasMoreAfter || !newest) {
        return false;
      }

      load('after', newest.id);

      return true;
    },

    retry: () => load(last.position, last.messageId, last.limit),
  };
};

export type HistoryLoader = ReturnType<typeof createLoader>;

/** The loaded messages of a channel, and ways to load more. */
export const useHistory = (channelId: string) => {
  const history = useClientStore('messages', ({ histories }) => histories[channelId] ?? EMPTY_HISTORY);
  const loader = useMemo(() => createLoader(channelId), [channelId]);

  return { history, loader };
};
