import type { ThreadSearch } from '@discord-react/core';
import { useCallback, useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

type Status = 'loading' | 'loaded' | 'failed';

/** Give what uses it a `key` when what it looks for can change. */
export const useThreadSearch = (channelId: string, { isArchived, name }: ThreadSearch) => {
  const [threadIds, setThreadIds] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<Status>('loading');

  const load = useCallback(
    (offset: number) => {
      const addPage = (page: { threadIds: string[]; hasMore: boolean }) => {
        setThreadIds((previous) => [...new Set([...previous, ...page.threadIds])]);
        setHasMore(page.hasMore);
        setStatus('loaded');
      };

      client.threads.search(channelId, { isArchived, name, offset }).then(addPage, () => setStatus('failed'));
    },
    [channelId, isArchived, name],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const loadMore = () => {
    if (hasMore && status === 'loaded') {
      setStatus('loading');
      load(threadIds.length);
    }
  };

  return { threadIds, status, loadMore };
};
