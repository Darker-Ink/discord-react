import { useEffect } from 'react';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { boostModals } from '@/features/boosts/modals';
import { client } from '@/shared/lib/client';
import { useGuildBoosts } from './useGuildBoosts';

/** Shows what the server can get for boosts to use something that's locked. Undefined until that's loaded. */
export const useUnlock = (guildId: string, skuId: string) => {
  const { catalog } = useGuildBoosts(guildId);
  const powerup = catalog.find((other) => other.skuId === skuId);

  useEffect(() => {
    void client.boosts.loadCatalog(guildId);
    void client.boosts.loadEntitlements(guildId);
  }, [guildId]);

  if (!powerup) {
    return undefined;
  }

  return () => {
    if (isBadgePack(powerup)) {
      void boostModals.badgePacks.open({ guildId });
    } else {
      openPowerup(guildId, powerup);
    }
  };
};
