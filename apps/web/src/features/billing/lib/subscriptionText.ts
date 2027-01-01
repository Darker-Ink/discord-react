import {
  areBoostsCanceled,
  getBoostCount,
  getGracePeriodEnd,
  getKnownPlan,
  isBoostPlan,
  isBoughtFromApple,
  isBoughtInStore,
  isNitroCanceled,
  NitroType,
  SubscriptionStatus,
  DAY,
  type KnownPlan,
  type Subscription,
  type SubscriptionInvoice,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { formatDate } from 'discord-mana';
import { formatPrice } from './formatPrice';
import { openDiscord } from './openDiscord';
import { formatRate } from './planText';
import { getStoreLinks } from './storeLinks';

const PAST_DUE_ARTICLE = 'https://support.discord.com/hc/articles/23082866222871';

/** Boosts that come with Nitro. */
const INCLUDED_BOOSTS = 2;

const getRate = (invoice: SubscriptionInvoice, plan: KnownPlan, isItem: (planId: string) => boolean) => {
  const item = invoice.invoice_items.find(({ subscription_plan_id: planId }) => isItem(planId));

  return item && formatRate(formatPrice(item.amount, invoice.currency), plan.interval, plan.intervalCount);
};

const getPastDueText = (subscription: Subscription) => {
  return intl.format(t.PREMIUM_SUBSCRIPTION_DESCRIPTION_PAST_DUE_WITH_HC_LINK, {
    endDate: formatDate(new Date(getGracePeriodEnd(subscription)), 'LL'),
    onClick: () => openDiscord(PAST_DUE_ARTICLE),
  });
};

const getPausePendingText = ({ pause_ends_at: pauseEnd, current_period_end: end }: Subscription) => {
  const pauseDate = new Date(end);

  return pauseEnd
    ? intl.format(t.PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSE_PENDING, {
        pauseDate,
        pauseDuration: Math.floor((Date.parse(pauseEnd) - pauseDate.getTime()) / DAY),
      })
    : intl.format(t.PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSE_PENDING_NO_DURATION, { pauseDate });
};

const getBasicText = (isCanceled: boolean, isTaxed: boolean, price?: string) => {
  if (!price) {
    return intl.string(
      isCanceled
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION_NO_PRICE
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_NO_PRICE,
    );
  }

  if (isCanceled) {
    return intl.format(
      isTaxed
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_PENDING_CANCELATION_TAX_EXCLUSIVE,
      { price },
    );
  }

  return intl.format(
    isTaxed ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0 : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_0_TAX_EXCLUSIVE,
    { price },
  );
};

const getClassicText = (isCanceled: boolean, isTaxed: boolean, price?: string) => {
  if (!price) {
    return intl.string(
      isCanceled
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION_NO_PRICE
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_NO_PRICE,
    );
  }

  if (isCanceled) {
    return intl.format(
      isTaxed
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_PENDING_CANCELATION_TAX_EXCLUSIVE,
      { price },
    );
  }

  return intl.format(
    isTaxed ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1 : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_1_TAX_EXCLUSIVE,
    { price },
  );
};

const getFullText = (isCanceled: boolean, isTaxed: boolean, price?: string) => {
  const num = INCLUDED_BOOSTS;

  if (!price) {
    return intl.format(
      isCanceled
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION_NO_PRICE
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_NO_PRICE,
      { num },
    );
  }

  if (isCanceled) {
    return intl.format(
      isTaxed
        ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION
        : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_PENDING_CANCELATION_TAX_EXCLUSIVE,
      { price, num },
    );
  }

  return intl.format(
    isTaxed ? t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2 : t.PREMIUM_SUBSCRIPTION_DESCRIPTION_TIER_2_TAX_EXCLUSIVE,
    { price, num },
  );
};

/** What the user gets with their Nitro and for how much. */
export const getNitroText = (subscription: Subscription, planId: string, invoice: SubscriptionInvoice) => {
  const { status, payment_source_id: sourceId, pause_ends_at: pauseEnd } = subscription;
  const plan = getKnownPlan(planId);

  const price =
    plan && !subscription.payment_gateway ? getRate(invoice, plan, (itemPlan) => itemPlan === planId) : undefined;

  // Without a way to pay it ends, unless there's nothing to pay.
  const isCanceled =
    isNitroCanceled(subscription) || (!sourceId && !isBoughtInStore(subscription) && invoice.subtotal > 0);

  if (!isCanceled) {
    switch (status) {
      case SubscriptionStatus.PausePending:
        return getPausePendingText(subscription);

      case SubscriptionStatus.Paused:
        return pauseEnd
          ? intl.format(t.PREMIUM_SUBSCRIPTION_DESCRIPTION_NITRO_PAUSED, { resumeDate: new Date(pauseEnd) })
          : undefined;

      case SubscriptionStatus.PastDue:
        return getPastDueText(subscription);
    }
  }

  const isTaxed = invoice.tax_inclusive ?? true;

  switch (plan?.nitroType) {
    case NitroType.Basic:
      return getBasicText(isCanceled, isTaxed, price);

    case NitroType.Classic:
      return getClassicText(isCanceled, isTaxed, price);

    default:
      return getFullText(isCanceled, isTaxed, price);
  }
};

/** How many boosts the user pays for, and how much. */
export const getBoostsText = (subscription: Subscription, invoice: SubscriptionInvoice) => {
  const { status, items, renewal_mutations: changes } = subscription;
  const quantity = getBoostCount(subscription);
  const plan = getKnownPlan(items[0].plan_id);
  const rate = plan && !isBoughtInStore(subscription) ? getRate(invoice, plan, isBoostPlan) : undefined;
  const isTaxed = invoice.tax_inclusive ?? true;

  if (areBoostsCanceled(subscription)) {
    return rate
      ? intl.format(
          isTaxed
            ? t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION
            : t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION_TAX_EXCLUSIVE,
          { quantity, rate },
        )
      : intl.format(t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PENDING_CANCELATION_NO_PRICE, { quantity });
  }

  if (status === SubscriptionStatus.PausePending || status === SubscriptionStatus.Paused) {
    return intl.string(t.GUILD_BOOSTING_DISABLED_HEADER);
  }

  const activeQuantity = changes ? getBoostCount(changes) : quantity;
  const pendingQuantity = Math.max(0, quantity - activeQuantity);

  if (pendingQuantity > 0) {
    return rate
      ? intl.format(
          isTaxed
            ? t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION
            : t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION_TAX_EXCLUSIVE,
          { activeQuantity, pendingQuantity, rate },
        )
      : intl.format(t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_PARTIAL_PENDING_CANCELATION_NO_PRICE, {
          activeQuantity,
          pendingQuantity,
        });
  }

  return rate
    ? intl.format(
        isTaxed ? t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO : t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_TAX_EXCLUSIVE,
        { quantity, rate },
      )
    : intl.format(t.PREMIUM_GUILD_SUBSCRIPTIONS_RENEWAL_INFO_NO_PRICE, { quantity });
};

/** When the user pays the next time and how much. */
export const getNextPaymentText = (subscription: Subscription, invoice: SubscriptionInvoice) => {
  const { status, current_period_end: end, pause_ends_at: pauseEnd } = subscription;
  const price = formatPrice(invoice.total, invoice.currency);
  const isFromStore = isBoughtInStore(subscription);
  const paymentGatewayName = isBoughtFromApple(subscription) ? 'Apple' : 'Google';
  const links = getStoreLinks(subscription);

  switch (status) {
    case SubscriptionStatus.Canceled:
      return intl.format(t.PREMIUM_SETTINGS_CANCELLED_INFO, {
        endDate: new Date(invoice.subscription_period_start),
      });

    case SubscriptionStatus.PausePending:
      return intl.format(t.PREMIUM_SETTINGS_PAUSE_PENDING_INFO, {
        pauseDate: new Date(end),
        resumeDate: new Date(pauseEnd ?? end),
      });

    case SubscriptionStatus.Paused:
      return pauseEnd
        ? intl.format(t.PREMIUM_SETTINGS_PAUSE_ENDS_AT_INFO, { resumeDate: new Date(pauseEnd) })
        : intl.string(t.PREMIUM_SETTINGS_PAUSED_INFO);

    case SubscriptionStatus.PastDue: {
      const endDate = new Date(getGracePeriodEnd(subscription));

      return isFromStore
        ? intl.format(t.PREMIUM_SETTINGS_PAST_DUE_INFO_EXTERNAL, {
            endDate,
            paymentGatewayName,
            paymentSourceLink: links.paymentSources,
          })
        : intl.format(t.PREMIUM_SETTINGS_PAST_DUE_INFO, { endDate, price });
    }
  }

  const renewalDate = new Date(invoice.subscription_period_start);

  return isFromStore
    ? intl.format(t.PREMIUM_SETTINGS_RENEWAL_INFO_EXTERNAL, {
        renewalDate,
        paymentGatewayName,
        subscriptionManagementLink: links.subscriptions,
      })
    : intl.format(t.PREMIUM_SETTINGS_RENEWAL_INFO, { renewalDate, price });
};
