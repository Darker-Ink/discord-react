import { PlanInterval, SubscriptionPlanId } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';

const PLAN_NAMES: Record<string, PlainMessage> = {
  [SubscriptionPlanId.BasicMonth]: t.PREMIUM_PLAN_MONTH_TIER_0,
  [SubscriptionPlanId.BasicYear]: t.PREMIUM_PLAN_YEAR_TIER_0,
  [SubscriptionPlanId.ClassicMonth]: t.PREMIUM_PLAN_MONTH_TIER_1,
  [SubscriptionPlanId.ClassicYear]: t.PREMIUM_PLAN_YEAR_TIER_1,
  [SubscriptionPlanId.NitroMonth]: t.PREMIUM_PLAN_MONTH_TIER_2,
  [SubscriptionPlanId.Nitro3Months]: t.PREMIUM_PLAN_3_MONTH_TIER_2,
  [SubscriptionPlanId.Nitro6Months]: t.PREMIUM_PLAN_6_MONTH_TIER_2,
  [SubscriptionPlanId.NitroYear]: t.PREMIUM_PLAN_YEAR_TIER_2,
  [SubscriptionPlanId.LegacyMonth]: t.PREMIUM_PLAN_MONTH,
  [SubscriptionPlanId.LegacyYear]: t.PREMIUM_PLAN_YEAR,
  [SubscriptionPlanId.GroupMonth]: t.PREMIUM_PLAN_MONTH_TIER_2,
  [SubscriptionPlanId.BoostMonth]: t.PREMIUM_GUILD_PLAN_MONTH,
  [SubscriptionPlanId.Boost3Months]: t.PREMIUM_GUILD_PLAN_3_MONTH,
  [SubscriptionPlanId.Boost6Months]: t.PREMIUM_GUILD_PLAN_6_MONTH,
  [SubscriptionPlanId.BoostYear]: t.PREMIUM_GUILD_PLAN_YEAR,
};

/** Plans paid for once, by ways to pay that can't be charged again. */
const SINGLE_PLAN_NAMES: Record<string, PlainMessage> = {
  [SubscriptionPlanId.BasicMonth]: t.PREMIUM_PLAN_ONE_MONTH_TIER_0,
  [SubscriptionPlanId.BasicYear]: t.PREMIUM_PLAN_ONE_YEAR_TIER_0,
  [SubscriptionPlanId.ClassicMonth]: t.PREMIUM_PLAN_ONE_MONTH_TIER_1,
  [SubscriptionPlanId.ClassicYear]: t.PREMIUM_PLAN_ONE_YEAR_TIER_1,
  [SubscriptionPlanId.NitroMonth]: t.PREMIUM_PLAN_ONE_MONTH_TIER_2,
  [SubscriptionPlanId.GroupMonth]: t.PREMIUM_PLAN_ONE_MONTH_TIER_2,
  [SubscriptionPlanId.NitroYear]: t.PREMIUM_PLAN_ONE_YEAR_TIER_2,
  [SubscriptionPlanId.BoostMonth]: t.PREMIUM_GUILD_PLAN_SINGLE_MONTH,
  [SubscriptionPlanId.BoostYear]: t.PREMIUM_GUILD_PLAN_SINGLE_YEAR,
};

/** "Nitro Monthly" */
export const getPlanName = (planId: string, { isSingle = false } = {}) => {
  const name = (isSingle ? SINGLE_PLAN_NAMES[planId] : undefined) ?? PLAN_NAMES[planId];

  return name ? intl.string(name) : undefined;
};

/** "$9.99 / Month" */
export const formatRate = (price: string, interval: number, intervalCount: number) => {
  if (interval === PlanInterval.Year) {
    return intl.formatToPlainString(t.BILLING_PRICE_PER_YEAR, { price });
  }

  return intervalCount === 1
    ? intl.formatToPlainString(t.BILLING_PRICE_PER_MONTH, { price })
    : intl.formatToPlainString(t.BILLING_PRICE_PER_MULTI_MONTHS, { price, intervalCount });
};
