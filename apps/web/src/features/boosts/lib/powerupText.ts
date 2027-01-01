import { intl, t } from '@discord/i18n';

/** `3 Boosts`, or `2+ Boosts` when that's where it starts. */
export const getCostText = (cost: number, isMinimum = false) => {
  return intl.formatToPlainString(t.GUILD_SETTINGS_PREMIUM_GUILD_TIER_REQUIREMENT, {
    required: cost,
    decorator: isMinimum ? '+' : '',
  });
};

/** What the server gets when it gives the perk back. */
export const getRefundText = (cost: number) => {
  return intl.formatToPlainString(t.SKILL_TREES_SKILL_DEACTIVATE_PERK_DESCRIPTION, { boostCount: cost });
};
