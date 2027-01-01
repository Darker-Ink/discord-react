import type { Badge, BadgeTier } from '@core/types';
import { isFixedBadge } from './badgeIds';

const findTier = ({ tiers }: Badge, key: string | null | undefined): BadgeTier | undefined => {
  return tiers.find((tier) => tier.key === key);
};

export const getCurrentTier = (badge: Badge) => findTier(badge, badge.current_tier);
export const getNextTier = (badge: Badge) => findTier(badge, badge.next_tier);

/** The level to show: the one that someone has, or the first one they could get. */
export const getShownTier = (badge: Badge) => {
  return (badge.owned ? getCurrentTier(badge) : getNextTier(badge)) ?? (badge.tiers[0] as BadgeTier | undefined);
};

/** When someone got the level they have. */
export const getBadgeDate = ({ current_tier: tier, tier_obtained_at: dates, obtained_at: date }: Badge) => {
  return (tier ? dates?.[tier] : undefined) ?? date ?? null;
};

/** How much is missing for the next level. */
export const getRemaining = ({ progress }: Badge) => {
  const [{ current, threshold } = { current: 0 }] = progress ?? [];

  return threshold ? Math.max(0, threshold - current) : 0;
};

/** True for a new level, false for a new badge. */
export const isLevelUp = (badge: Badge) => findTier(badge, badge.previous_acked_tier) !== undefined;

/** For the list of badges: what someone has, and what they can still get. */
export const splitBadges = (badges: Badge[]) => ({
  owned: badges.filter(({ owned }) => owned),
  earnable: badges.filter(({ owned, is_earnable: isEarnable }) => !owned && isEarnable),
});

/** For changing one's own badges. */
export const groupOwnBadges = (badges: Badge[]) => {
  const owned = badges.filter((badge) => badge.owned);
  const changeable = owned.filter(({ badge_id: id }) => !isFixedBadge(id));

  return {
    fixed: owned.filter(({ badge_id: id }) => isFixedBadge(id)),
    shown: changeable.filter(({ hidden }) => !hidden),
    hidden: changeable.filter(({ hidden }) => hidden),
  };
};
