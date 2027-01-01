import { useEffect, useRef } from 'react';
import { takePowerupFromAddress } from '@/features/boosts/lib/boostPage';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import { isBadgePack } from '@/features/boosts/lib/powerupKinds';
import { boostModals } from '@/features/boosts/modals';
import { useGuildBoosts } from './useGuildBoosts';

/** Opens the perk that's in the address, once it's known. */
export const useLinkedPowerup = (guildId: string) => {
  const { catalog } = useGuildBoosts(guildId);
  const skuIdRef = useRef<string | null>(null);

  useEffect(() => {
    skuIdRef.current = takePowerupFromAddress() ?? skuIdRef.current;

    const powerup = catalog.find(({ skuId }) => skuId === skuIdRef.current);

    if (!powerup) {
      return;
    }

    skuIdRef.current = null;

    if (isBadgePack(powerup)) {
      void boostModals.badgePacks.open({ guildId });
    } else {
      openPowerup(guildId, powerup);
    }
  }, [guildId, catalog]);
};
