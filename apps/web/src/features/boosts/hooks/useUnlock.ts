import { useEffect } from 'react';
import { openBoosts } from '@/features/boosts/lib/boostPage';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { boostModals } from '@/features/boosts/modals';
import { closeLayer } from '@/features/settings/lib/layer/layers';
import { client } from '@/shared/lib/client';
import { useGuildBoosts } from './useGuildBoosts';

/** Shows what the server can get for boosts to use something that's locked. */
export const useUnlock = (guildId: string, skuId: string) => {
  const { catalog } = useGuildBoosts(guildId);
  const powerup = catalog.find((other) => other.skuId === skuId);

  useEffect(() => {
    void client.boosts.loadCatalog(guildId);
    void client.boosts.loadEntitlements(guildId);
  }, [guildId]);

  return () => {
    if (!powerup) {
      closeLayer();
      openBoosts(guildId, skuId);
    } else if (isBadgePack(powerup)) {
      void boostModals.badgePacks.open({ guildId });
    } else {
      openPowerup(guildId, powerup);
    }
  };
};
