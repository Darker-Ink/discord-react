import { getBoostCounts, isBoostOver, PowerupSku } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildBoosts } from './useGuildBoosts';

/** What the server is about to lose because people stopped boosting it. Null when everything stays. */
export const useEndingPerks = (guildId: string) => {
  const { guild, catalog, entitlements } = useGuildBoosts(guildId);
  const applied = useClientStore('boosts', (state) => state.applied[guildId]?.value);

  const ending = entitlements
    .filter(({ ends_at: endsAt }) => endsAt)
    .toSorted((a, b) => (a.ends_at! < b.ends_at! ? -1 : 1))
    .flatMap(({ sku_id: skuId }) => catalog.find((powerup) => powerup.skuId === skuId) ?? []);

  const staying = (applied ?? []).filter((boost) => !isBoostOver(boost) && !boost.ends_at).length;
  const missing = guild ? getBoostCounts(guild, entitlements).spent - staying : 0;

  if (ending.length === 0 || missing <= 0) {
    return null;
  }

  return {
    description: intl.formatToPlainString(t.SKILL_TREES_WARNING_DESCRIPTION, {
      boostCount: missing,
      perksString: ending.map(({ title }) => title).join(', '),
    }),

    /** About the server's own link, which doesn't come back by itself. */
    linkWarning: ending.some(({ skuId }) => skuId === PowerupSku.VanityUrl)
      ? intl.string(t.POWERUP_WARNING_VANITY_URL_DISABLED)
      : null,
  };
};
