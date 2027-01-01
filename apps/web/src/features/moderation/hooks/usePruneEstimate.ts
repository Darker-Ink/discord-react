import { useEffect } from 'react';
import { useStore } from 'zustand';
import { getEstimateKey, isFresh, pruneEstimatesStore, saveEstimate } from '@/features/moderation/lib/pruneEstimates';
import { client } from '@/shared/lib/client';

/** How many members a prune would kick. The gateway sends it in parts, and nothing until it has counted some. */
export const usePruneEstimate = (guildId: string, days: number, roleIds: string[]) => {
  const key = getEstimateKey({ guildId, days, roleIds });
  const saved = useStore(pruneEstimatesStore, (estimates) => estimates[key]);
  const estimate = saved && isFresh(saved) ? saved : undefined;
  const isKnown = estimate !== undefined;

  useEffect(() => {
    return client.subscribe('GUILD_PRUNE_UPDATE', ({ guild_id: updatedId, prune }) => {
      if (prune.is_preview) {
        const target = { guildId: updatedId, days: prune.days, roleIds: prune.include_roles };

        saveEstimate(target, Number(prune.prune_count), prune.is_finished);
      }
    });
  }, []);

  useEffect(() => {
    if (!isKnown) {
      // Without an answer it stays at "calculating".
      client.moderation.startPruneCount(guildId, { days, roleIds }).catch(() => undefined);
    }

    // `key` stands for the other three.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isKnown]);

  return { count: estimate?.count, isCounting: !estimate?.isFinished };
};
