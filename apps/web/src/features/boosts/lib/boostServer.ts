import { isBoostAvailable } from '@discord/core';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { boostModals } from '@/features/boosts/modals';
import { openDiscordBoosts } from './boostPage';

interface BoostServerOptions {
  /** How many boosts the server needs. Without it the user picks the number. */
  count?: number;

  /** They're for something that's turned on right after. */
  isForPowerup?: boolean;

  /** Once the server has them. */
  onDone?: () => void;
}

/** Uses boosts that the user has for a server, after asking. Without enough of them it goes to Discord's page. */
export const boostServer = async (guildId: string, { count, isForPowerup, onDone }: BoostServerOptions = {}) => {
  const guild = getGuild(guildId);
  const slots = (await client.boosts.loadSlots()) ?? [];
  const free = slots.filter((slot) => isBoostAvailable(slot));

  if (!guild) {
    return;
  }

  if (free.length === 0 || free.length < (count ?? 1)) {
    openDiscordBoosts(guildId);

    return;
  }

  // With only one there's nothing to pick.
  const isPicked = count === undefined && free.length > 1;

  await boostModals.applyBoosts.open({
    guild,
    slots: isPicked ? undefined : free.slice(0, count),
    isForPowerup,
    onDone,
  });
};
