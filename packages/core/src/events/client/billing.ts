import type { Loadable } from '@core/lib';
import type { Entitlement, PaymentSource, Subscription, SubscriptionInvoice } from '@core/types';

/** What the user pays for. It's only ever kept in memory. */
export interface BillingClientEvents {
  PAYMENT_SOURCES_CHANGE: { sources: Loadable<PaymentSource[]> };
  SUBSCRIPTIONS_CHANGE: { subscriptions: Loadable<Subscription[]> };

  /** What the user has of Nitro without a payment, like months from gifts. */
  SUBSCRIPTION_CREDITS_CHANGE: { credits: Loadable<Entitlement[]> };

  /** The next payment of a subscription. */
  SUBSCRIPTION_PREVIEW_CHANGE: { subscriptionId: string; invoice: Loadable<SubscriptionInvoice> };
}
