import type { MessagePin } from '@discord-react/core';
import { useCallback, useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

export type PinsStatus = 'loading' | 'loaded' | 'failed';

/** The pinned messages of a channel, newest first. They follow what others pin while they're shown. */
export const usePins = (channelId: string) => {
  const [pins, setPins] = useState<MessagePin[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<PinsStatus>('loading');

  const load = useCallback(
    (before?: string) => {
      const addPage = (page: { items: MessagePin[]; has_more: boolean }) => {
        setPins((previous) => (before ? [...previous, ...page.items] : page.items));
        setHasMore(page.has_more);
        setStatus('loaded');
      };

      client.messages.getPins(channelId, before).then(addPage, () => setStatus('failed'));
    },
    [channelId],
  );

  useEffect(() => {
    const remove = (id: string) => setPins((previous) => previous.filter(({ message }) => message.id !== id));

    const unsubscribe = [
      client.subscribe('MESSAGE_DELETE', ({ id }) => remove(id)),

      client.subscribe('MESSAGE_UPDATE', ({ id, channel_id: updatedId, pinned }) => {
        if (pinned === false) {
          remove(id);
        } else if (pinned && updatedId === channelId) {
          load();
        }
      }),
    ];

    load();

    return () => unsubscribe.forEach((stop) => stop());
  }, [channelId, load]);

  const loadMore = () => {
    setStatus('loading');
    load(pins.at(-1)?.pinned_at);
  };

  return { pins, status, hasMore, loadMore };
};
