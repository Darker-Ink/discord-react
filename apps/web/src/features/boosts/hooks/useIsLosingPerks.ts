import { useEffect } from 'react';
import { client } from '@/shared/lib/client';
import { useGuildBoosts } from './useGuildBoosts';

/** Whether a perk of the server ends soon. Only those who can do something about it see that. */
export const useIsLosingPerks = (guildId: string) => {
  const { entitlements, canManage } = useGuildBoosts(guildId);

  useEffect(() => {
    if (canManage) {
      void client.boosts.loadCatalog(guildId);
      void client.boosts.loadEntitlements(guildId);
    }
  }, [guildId, canManage]);

  return canManage && entitlements.some(({ ends_at: endsAt }) => endsAt);
};
