import type { Loadable } from '@core/lib';
import type { Entitlement, PaymentSource, StorePlan, Subscription, SubscriptionInvoice } from '@core/types';
import { createEventStore } from './createEventStore';

/** Never save, log or report any of it. It's gone with the logout. */
export interface BillingState {
  paymentSources: Loadable<PaymentSource[]>;
  subscriptions: Loadable<Subscription[]>;

  /** Months of Nitro that weren't used yet. */
  credits: Loadable<Entitlement[]>;

  /** The next payment, by subscription. */
  previews: Record<string, Loadable<SubscriptionInvoice>>;

  /** What things cost, by SKU. */
  plans: Record<string, Loadable<StorePlan[]>>;
}

const EMPTY: BillingState = {
  paymentSources: { isLoading: false },
  subscriptions: { isLoading: false },
  credits: { isLoading: false },
  previews: {},
  plans: {},
};

export const createBillingStore = createEventStore<BillingState>({
  initialState: EMPTY,
  handlers: {
    PAYMENT_SOURCES_CHANGE: (_state, { sources }) => ({ paymentSources: sources }),
    SUBSCRIPTIONS_CHANGE: (_state, { subscriptions }) => ({ subscriptions }),
    SUBSCRIPTION_CREDITS_CHANGE: (_state, { credits }) => ({ credits }),

    SUBSCRIPTION_PREVIEW_CHANGE: ({ previews }, { subscriptionId, invoice }) => ({
      previews: { ...previews, [subscriptionId]: invoice },
    }),

    STORE_PLANS_CHANGE: ({ plans }, { skuId, plans: changed }) => ({ plans: { ...plans, [skuId]: changed } }),

    LOGOUT: () => EMPTY,
  },
});
