import {
  DAY,
  NitroType,
  PaymentGateway,
  PlanInterval,
  SubscriptionPlanId,
  SubscriptionStatus,
  SubscriptionType,
} from '@core/constants';
import type { StorePlan, Subscription, SubscriptionItem } from '@core/types';

const { Month, Year } = PlanInterval;

export interface KnownPlan {
  interval: number;

  /** 3 for every third month. */
  intervalCount: number;

  /** One of `NitroType`. Missing when it's for boosts. */
  nitroType?: number;
}

const plan = (interval: number, intervalCount = 1, nitroType?: number): KnownPlan => {
  return { interval, intervalCount, nitroType };
};

const KNOWN_PLANS: Record<string, KnownPlan> = {
  [SubscriptionPlanId.BasicMonth]: plan(Month, 1, NitroType.Basic),
  [SubscriptionPlanId.BasicYear]: plan(Year, 1, NitroType.Basic),
  [SubscriptionPlanId.ClassicMonth]: plan(Month, 1, NitroType.Classic),
  [SubscriptionPlanId.ClassicYear]: plan(Year, 1, NitroType.Classic),
  [SubscriptionPlanId.NitroMonth]: plan(Month, 1, NitroType.Nitro),
  [SubscriptionPlanId.Nitro3Months]: plan(Month, 3, NitroType.Nitro),
  [SubscriptionPlanId.Nitro6Months]: plan(Month, 6, NitroType.Nitro),
  [SubscriptionPlanId.NitroYear]: plan(Year, 1, NitroType.Nitro),
  [SubscriptionPlanId.LegacyMonth]: plan(Month, 1, NitroType.Nitro),
  [SubscriptionPlanId.LegacyYear]: plan(Year, 1, NitroType.Nitro),
  [SubscriptionPlanId.GroupMonth]: plan(Month, 1, NitroType.Nitro),
  [SubscriptionPlanId.BoostMonth]: plan(Month),
  [SubscriptionPlanId.Boost3Months]: plan(Month, 3),
  [SubscriptionPlanId.Boost6Months]: plan(Month, 6),
  [SubscriptionPlanId.BoostYear]: plan(Year),
  [SubscriptionPlanId.NoneMonth]: plan(Month),
  [SubscriptionPlanId.None3Months]: plan(Month, 3),
  [SubscriptionPlanId.None6Months]: plan(Month, 6),
  [SubscriptionPlanId.NoneYear]: plan(Year),
};

/** What an ordinary subscription costs, in the smallest unit of its currency. */
export const getPlanPrice = ({ price, currency, prices }: StorePlan) => {
  const [local] = prices?.[0]?.country_prices.prices ?? [];

  if (local) {
    return local;
  }

  return price !== undefined && currency ? { amount: price, currency } : undefined;
};

const BOOST_PLANS = new Set<string>([
  SubscriptionPlanId.BoostMonth,
  SubscriptionPlanId.Boost3Months,
  SubscriptionPlanId.Boost6Months,
  SubscriptionPlanId.BoostYear,
]);

/** How long a plan of Discord's own lasts and what kind of Nitro it has. */
export const getKnownPlan = (planId: string): KnownPlan | undefined => KNOWN_PLANS[planId];

export const isBoostPlan = (planId: string) => BOOST_PLANS.has(planId);

export const isBoughtFromApple = ({ payment_gateway: gateway }: Pick<Subscription, 'payment_gateway'>) => {
  return gateway === PaymentGateway.Apple || gateway === PaymentGateway.AppleAdvancedCommerce;
};

/** Whether it was bought in the app store of a phone, which is then the only place to manage it. */
export const isBoughtInStore = (subscription: Pick<Subscription, 'payment_gateway'>) => {
  return isBoughtFromApple(subscription) || subscription.payment_gateway === PaymentGateway.Google;
};

const findNitroItem = (items: SubscriptionItem[]) => {
  return items.find(({ plan_id: planId }) => getKnownPlan(planId)?.nitroType !== undefined);
};

/** The Nitro in a subscription. Null when it's only for boosts. */
export const getNitroPlanId = ({ items }: Pick<Subscription, 'items'>) => findNitroItem(items)?.plan_id ?? null;

export const getBoostCount = ({ items }: Pick<Subscription, 'items'>) => {
  return items.find(({ plan_id: planId }) => isBoostPlan(planId))?.quantity ?? 0;
};

/** Whether the Nitro in it ends with the time that's paid for. */
export const isNitroCanceled = (subscription: Subscription) => {
  const { status, renewal_mutations: changes } = subscription;

  if (status === SubscriptionStatus.Canceled) {
    return true;
  }

  return changes && !isBoughtInStore(subscription) ? getNitroPlanId(changes) === null : false;
};

/** Whether the boosts in it end with the time that's paid for. */
export const areBoostsCanceled = (subscription: Subscription) => {
  const { status, renewal_mutations: changes } = subscription;

  if (status === SubscriptionStatus.Canceled) {
    return true;
  }

  return changes && !isBoughtInStore(subscription) ? getBoostCount(changes) === 0 : false;
};

const APPLE_DAYS = 28;
const DEFAULT_DAYS = 30;
const NO_SOURCE_DAYS = 3;

/** When a subscription that couldn't be paid ends, in milliseconds. */
export const getGracePeriodEnd = (subscription: Subscription) => {
  const { metadata, current_period_start: start, payment_source_id: sourceId } = subscription;
  const isApple = isBoughtFromApple(subscription);

  const end = isApple
    ? metadata?.apple_grace_period_expires_date
    : isBoughtInStore(subscription)
      ? metadata?.google_grace_period_expires_date
      : metadata?.grace_period_expires_date;

  if (end) {
    return Date.parse(end);
  }

  const days = isApple ? APPLE_DAYS : isBoughtInStore(subscription) || sourceId ? DEFAULT_DAYS : NO_SOURCE_DAYS;

  return Date.parse(start) + days * DAY;
};

const SHOWN_STATUSES = new Set<number>([
  SubscriptionStatus.Active,
  SubscriptionStatus.PastDue,
  SubscriptionStatus.Canceled,
  SubscriptionStatus.PausePending,
  SubscriptionStatus.Paused,
]);

/** What the settings show as the user's subscriptions. More than one is a mistake that they can have undone. */
export const getNitroSubscriptions = (subscriptions: Subscription[]) => {
  return subscriptions.filter(({ type, status }) => type === SubscriptionType.Nitro && SHOWN_STATUSES.has(status));
};
