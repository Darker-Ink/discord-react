import { getMissingBoosts, type Powerup } from '@discord/core';
import { closeAllModals } from 'discord-mana';
import { useState } from 'react';
import { boostServer } from '@/features/boosts/lib/boostServer';
import { boostModals } from '@/features/boosts/modals';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { useGuildBoosts } from './useGuildBoosts';

interface TogglePowerupOptions {
  /** Keeps the modals under the one that says that it's on. */
  keepsModals?: boolean;
}

/** Gets something for a server's boosts. When there aren't enough, the user's own are offered first. */
export const useEnablePowerup = (guildId: string, powerup: Powerup, { keepsModals }: TogglePowerupOptions = {}) => {
  const { guild, catalog, entitlements } = useGuildBoosts(guildId);
  const [isBoosting, setIsBoosting] = useState(false);

  const { submit, isPending, error } = useSubmit(
    () => client.boosts.setPowerup(guildId, powerup.skuId, true),
    () => {
      if (!keepsModals) {
        closeAllModals();
      }

      void boostModals.powerupEnabled.open({ guildId, powerup });
    },
  );

  const enable = async () => {
    const missing = guild ? getMissingBoosts(guild, powerup, catalog, entitlements) : 0;

    if (missing === 0) {
      await submit();

      return;
    }

    setIsBoosting(true);
    await boostServer(guildId, { count: missing, isForPowerup: true, onDone: () => void submit() });
    setIsBoosting(false);
  };

  return { enable, isPending: isPending || isBoosting, error };
};
