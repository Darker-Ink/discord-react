import type { Powerup } from '@discord/core';
import { boostModals } from '@/features/boosts/modals';

/** Shows what a level or a perk is, with the button to get it. */
export const openPowerup = (guildId: string, powerup: Powerup) => {
  if (powerup.type === 'level') {
    void boostModals.level.open({ guildId, powerup });
  } else {
    void boostModals.perk.open({ guildId, powerup });
  }
};
