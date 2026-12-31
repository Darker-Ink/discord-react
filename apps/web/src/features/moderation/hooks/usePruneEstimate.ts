import { useEffect, useState } from 'react';
import { estimatePrune } from '@/features/moderation/lib/actions';

/** How many members a prune would kick. Undefined while it's being counted. */
export const usePruneEstimate = (guildId: string, days: number, roleIds: string[]) => {
  const roles = roleIds.toSorted().join(',');
  const key = `${days}:${roles}`;
  const [estimate, setEstimate] = useState<{ key: string; count?: number }>();

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      const result = await estimatePrune(guildId, days, roles).catch(() => null);

      if (isCurrent) {
        setEstimate({ key, count: result?.pruned ?? undefined });
      }
    };

    void load();

    return () => {
      isCurrent = false;
    };
  }, [guildId, days, roles, key]);

  return estimate?.key === key ? estimate.count : undefined;
};
