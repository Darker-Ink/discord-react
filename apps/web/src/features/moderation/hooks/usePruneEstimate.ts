import { useEffect, useState } from 'react';
import { startPruneEstimate } from '@/features/moderation/lib/actions';
import { client } from '@/shared/lib/client';

interface PruneEstimate {
  key: string;
  count: number;
  isFinished: boolean;
}

const getKey = (guildId: string, days: number, roleIds: string[]) =>
  `${guildId}:${days}:${roleIds.toSorted().join(',')}`;

/** How many members a prune would kick. The gateway sends it in parts, and nothing until it has counted some. */
export const usePruneEstimate = (guildId: string, days: number, roleIds: string[]) => {
  const key = getKey(guildId, days, roleIds);
  const [estimates, setEstimates] = useState<Record<string, PruneEstimate>>({});
  const estimate = estimates[key] as PruneEstimate | undefined;
  const isKnown = estimate !== undefined;

  useEffect(() => {
    return client.subscribe('GUILD_PRUNE_UPDATE', ({ guild_id: updatedId, prune }) => {
      if (!prune.is_preview) {
        return;
      }

      const updated = {
        key: getKey(updatedId, prune.days, prune.include_roles),
        count: Number(prune.prune_count),
        isFinished: prune.is_finished,
      };

      setEstimates((current) => ({ ...current, [updated.key]: updated }));
    });
  }, []);

  useEffect(() => {
    if (!isKnown) {
      // Without an answer it stays at "calculating".
      startPruneEstimate(guildId, days, roleIds).catch(() => {});
    }

    // `key` stands for the other three.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isKnown]);

  return { count: estimate?.count, isCounting: !estimate?.isFinished };
};
