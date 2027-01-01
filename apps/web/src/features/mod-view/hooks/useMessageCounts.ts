import { useCallback, useEffect, useRef, useState } from 'react';
import { countMessages, type MessageCounts } from '@/features/mod-view/lib/countMessages';

type Counts = { status: 'loading' | 'failed' } | ({ status: 'loaded' } & MessageCounts);

/** How much someone wrote in a server, with a way to count it again. */
export const useMessageCounts = (guildId: string, userId: string) => {
  const [counts, setCounts] = useState<Counts>({ status: 'loading' });
  const running = useRef<AbortController>(undefined);

  const count = useCallback(async () => {
    const controller = new AbortController();

    running.current?.abort();
    running.current = controller;

    try {
      const loaded = await countMessages(guildId, userId, controller.signal);

      setCounts({ status: 'loaded', ...loaded });
    } catch {
      if (!controller.signal.aborted) {
        setCounts({ status: 'failed' });
      }
    }
  }, [guildId, userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- it's only set when the server has answered.
    void count();

    return () => running.current?.abort();
  }, [count]);

  const refresh = () => {
    setCounts({ status: 'loading' });

    return count();
  };

  return { counts, refresh };
};
