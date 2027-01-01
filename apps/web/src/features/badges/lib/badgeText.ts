import {
  BADGE_STAT_BURNT_ORBS,
  BadgeId,
  getBadgeDate,
  getCurrentTier,
  getShownTier,
  isFixedBadge,
  NitroType,
  type Badge,
  type BadgeTier,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';

/** Nobody knows anymore when people got some of the oldest badges. */
const NO_DATE = [
  t.BADGE_DIRECTORY_LEGACY_NO_DATE_VERY_EARLY,
  t.BADGE_DIRECTORY_LEGACY_NO_DATE_IYKYK,
  t.BADGE_DIRECTORY_LEGACY_NO_DATE_LOST_TO_TIME,
];

/** Badges with a higher number came after Discord's list of badges. */
const LAST_OLD_BADGE = BadgeId.Orbs;

/** Only counts for people who let Discord use their activity. */
const ACTIVITY_BADGES: BadgeId[] = [BadgeId.GameVariety, BadgeId.GameTime, BadgeId.Streaming];

export const isNitroBadge = ({ badge_id: id }: Badge) => id === BadgeId.Nitro;
export const isActivityBadge = ({ badge_id: id }: Badge) => ACTIVITY_BADGES.includes(id);

/** Nobody can get it anymore. */
export const isLegacyBadge = ({ badge_id: id, is_earnable: isEarnable }: Badge) => {
  return id <= LAST_OLD_BADGE && !isEarnable;
};

/** The kinds of Nitro that came later have no levels. */
export const isLockedByNitro = (badge: Badge, viewer: User | null) => {
  const type = viewer?.premium_type;

  return isNitroBadge(badge) && (type === NitroType.Classic || type === NitroType.Basic);
};

export const getRandomNoDate = () => NO_DATE[Math.floor(Math.random() * NO_DATE.length)]!;

/** With a level as the name, the name of the badge goes over it. */
export const getBadgeTitle = (badge: Badge, tier = getCurrentTier(badge)) => {
  const isNitro = isNitroBadge(badge);

  if (isNitro) {
    const name = [intl.string(t.PREMIUM), tier?.name ?? tier?.key].filter(Boolean).join(' ');

    return { title: name, fullName: name };
  }

  return tier?.name && badge.owned
    ? { eyebrow: badge.name, title: tier.name, fullName: `${badge.name} ${tier.name}` }
    : { title: badge.name, fullName: badge.name };
};

/** "Unlocked Jan 5, 2024", or what there is instead. */
export const getBadgeStatus = (badge: Badge, noDate: string) => {
  const date = getBadgeDate(badge);

  if (!badge.owned) {
    return intl.string(t.BADGE_DIRECTORY_NOT_UNLOCKED_YET);
  }

  if (badge.badge_id === BadgeId.AprilFools2026) {
    return intl.string(t.BADGE_DIRECTORY_APRIL_TAGLINE);
  }

  if (isLegacyBadge(badge) && !date) {
    return noDate;
  }

  return date && !isFixedBadge(badge.badge_id)
    ? intl.formatToPlainString(t.BADGE_DIRECTORY_UNLOCKED_DATE, { date: new Date(date) })
    : intl.string(t.BADGE_DIRECTORY_UNLOCKED);
};

/** How to get it. At the last level there's nothing left to get. */
export const getBadgeDescription = (badge: Badge, ownBadge: Badge | undefined) => {
  const isDone = ownBadge?.owned && ownBadge.tiers.length > 0 && !ownBadge.next_tier;

  return isDone
    ? intl.string(t.BADGE_DIRECTORY_MAX_TIER_DESCRIPTION)
    : (ownBadge?.description ?? badge.description ?? '');
};

/** Of a badge that counts something: the number, and what it is. */
export const getBadgeStat = ({ badge_id: id, stats }: Badge) => {
  const count = stats?.find(({ unit }) => unit === BADGE_STAT_BURNT_ORBS)?.value;

  return id === BadgeId.OrbVoid && count !== undefined
    ? {
        value: intl.formatToPlainString(t.BADGE_STAT_VALUE, { count }),
        label: intl.formatToPlainString(t.BADGE_STAT_UNIT_BURNT_ORBS, { count }),
      }
    : null;
};

interface BadgeArt {
  simple_icon_url?: string;
  complex_icon_static_url?: string;
  complex_icon_animated_url?: string;
}

/** The large picture. Levels have their own. */
export const getBadgeArt = (badge: Badge, tier: BadgeTier | undefined, canMove: boolean) => {
  const find = (name: keyof BadgeArt) => tier?.[name] ?? badge[name];
  const animated = canMove ? find('complex_icon_animated_url') : undefined;

  return {
    url: animated ?? find('complex_icon_static_url') ?? find('simple_icon_url'),
    isAnimated: animated !== undefined,
  };
};

/** For the list of badges, where each one is only a small picture. */
export const getBadgeLabel = (badge: Badge) => {
  const tier = badge.tiers.length > 0 ? getShownTier(badge) : undefined;
  const level = isNitroBadge(badge) ? (tier?.name ?? tier?.key) : tier?.name;

  return level ? `${badge.name}, ${level}` : badge.name;
};
