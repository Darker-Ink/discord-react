import { intl, t } from '@discord/i18n';
import type { APIProfileBadge, APIUserProfile } from 'discord-mana';

/** The badge of Nitro has one kind for each step of the way. */
const TENURE_BADGE = /^premium_tenure_\d+_month/;

const getDescription = (
  id: string,
  { premium_since: premiumSince, premium_guild_since: boostingSince }: APIUserProfile,
) => {
  if (premiumSince && TENURE_BADGE.test(id)) {
    return intl.formatToPlainString(t.TIERED_TENURE_BADGE_SUBSCRIBER_SINCE, { date: new Date(premiumSince) });
  }

  if (premiumSince && id === 'premium') {
    return intl.formatToPlainString(t.PREMIUM_BADGE_TOOLTIP, { date: new Date(premiumSince) });
  }

  if (boostingSince && id.startsWith('guild_booster_lvl')) {
    return intl.formatToPlainString(t.PREMIUM_GUILD_SUBSCRIPTION_TOOLTIP, { date: new Date(boostingSince) });
  }

  return undefined;
};

/** Those of Nitro and boosting say since when, in the language of the user. */
export const getDatedBadges = (profile: APIUserProfile) => {
  return (profile.badges ?? []).map((badge): APIProfileBadge => ({
    ...badge,
    description: getDescription(badge.id, profile) ?? badge.description,
  }));
};
