import { BADGE_PACK_SKUS, getPowerupStatus } from '@discord/core';
import { useGuildBoosts } from './useGuildBoosts';

/** The packs of badges that a server can get for its tag, and what they take together. */
export const useBadgePacks = (guildId: string) => {
  const { guild, catalog, entitlements } = useGuildBoosts(guildId);
  const packs = BADGE_PACK_SKUS.flatMap((skuId) => catalog.find((powerup) => powerup.skuId === skuId) ?? []);

  const statuses = packs.map((powerup) => ({
    powerup,
    status: guild && getPowerupStatus(guild, powerup, entitlements),
  }));

  const bought = statuses.filter(({ status }) => status?.type === 'bought');
  const isOn = statuses.some(({ status }) => status && status.type !== 'inactive');
  const costs = packs.map(({ cost }) => cost);
  const total = costs.reduce((sum, cost) => sum + cost, 0);
  const cheapest = Math.min(...costs);

  const [endsAt = null] = bought.flatMap(({ status }) => status?.endsAt ?? []).toSorted();

  return {
    packs,
    isOn,

    /** When the first of them ends. */
    endsAt,

    /** For the ones that the server has, or the cheapest when it has none. */
    cost: isOn ? bought.reduce((sum, { powerup }) => sum + powerup.cost, 0) : cheapest,

    isMinimumCost: !isOn && total > cheapest,
  };
};
