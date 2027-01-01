import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** How many members a prune would kick. Undefined while it's being counted. */
export const usePruneEstimate = (guildId: string, days: number, roleIds: string[]) => {
  const roles = roleIds.toSorted().join(',');
  const key = `${days}:${roles}`;
  const [estimate, setEstimate] = useState<{ key: string; count?: number }>();

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      const count = await client.moderation
        .countPrunable(guildId, { days, roleIds: roles ? roles.split(',') : [] })
        .catch(() => null);

      if (isCurrent) {
        setEstimate({ key, count: count ?? undefined });
      }
    };

    void load();

    return () => {
      isCurrent = false;
    };
  }, [guildId, days, roles, key]);

  return estimate?.key === key ? estimate.count : undefined;
};
