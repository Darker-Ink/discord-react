import { toPaymentSource, toReceipt, type RawPaymentSource, type RawReceipt } from '@core/account/paymentSources';
import { ME, NITRO_APPLICATION_ID, Routes } from '@core/constants';
import type {
  Entitlement,
  InvoiceLinks,
  PaymentSource,
  ReceiptPage,
  StorePlan,
  Subscription,
  SubscriptionInvoice,
} from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/**
 * Shows what the user pays for and how. It only ever reads: nothing in here buys, renews, cancels or refunds anything, or
 * changes a way to pay, and nothing like that may be added. That's done on Discord's own pages.
 */
export const createBillingActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const loadPaymentSources = createLoader<PaymentSource[]>(context, {
    get: () => stores.billing.getState().paymentSources,
    set: (_key, sources) => dispatcher.dispatch('PAYMENT_SOURCES_CHANGE', { sources }),
    request: async () => (await rest.get<RawPaymentSource[]>(Routes.billing.paymentSources)).map(toPaymentSource),
  });

  const loadSubscriptions = createLoader<Subscription[]>(context, {
    get: () => stores.billing.getState().subscriptions,
    set: (_key, subscriptions) => dispatcher.dispatch('SUBSCRIPTIONS_CHANGE', { subscriptions }),
    request: () => rest.get(Routes.billing.subscriptions),
  });

  const loadPreview = createLoader<SubscriptionInvoice>(context, {
    get: (id) => stores.billing.getState().previews[id],
    set: (subscriptionId, invoice) => dispatcher.dispatch('SUBSCRIPTION_PREVIEW_CHANGE', { subscriptionId, invoice }),
    request: (id) => rest.get(Routes.billing.preview(id)),
  });

  const loadCredits = createLoader<Entitlement[]>(context, {
    get: () => stores.billing.getState().credits,
    set: (_key, credits) => dispatcher.dispatch('SUBSCRIPTION_CREDITS_CHANGE', { credits }),

    request: () => {
      return rest.get(Routes.billing.entitlements(NITRO_APPLICATION_ID), { query: { exclude_consumed: true } });
    },
  });

  const loadPlans = createLoader<StorePlan[]>(context, {
    get: (skuId) => stores.billing.getState().plans[skuId],
    set: (skuId, plans) => dispatcher.dispatch('STORE_PLANS_CHANGE', { skuId, plans }),

    request: (skuId) => {
      return rest.get(Routes.billing.plans(skuId), {
        query: { country_code: stores.account.getState().countryCode },
      });
    },
  });

  // Someone who just changed something on Discord's page sees it here.
  dispatcher.subscribe('USER_PAYMENT_SOURCES_UPDATE', () => {
    if (stores.billing.getState().paymentSources.value) {
      void loadPaymentSources(ME, { force: true });
    }
  });

  dispatcher.subscribe('USER_SUBSCRIPTIONS_UPDATE', () => {
    const { subscriptions, previews } = stores.billing.getState();

    if (subscriptions.value) {
      void loadSubscriptions(ME, { force: true });
      Object.keys(previews).forEach((id) => void loadPreview(id, { force: true }));
    }
  });

  return {
    /** How the user can pay. */
    loadPaymentSources: (options?: { force?: boolean }) => loadPaymentSources(ME, options),

    loadSubscriptions: (options?: { force?: boolean }) => loadSubscriptions(ME, options),

    /** The next payment of a subscription. */
    loadPreview,

    /** What something costs, to show it. */
    loadPlans,

    /** Months of Nitro that are used before the user pays again. */
    loadCredits: (options?: { force?: boolean }) => loadCredits(ME, options),

    /** What was paid, the newest first. The answer isn't kept in a store. */
    getHistory: async ({ before, limit }: { before?: string; limit: number }): Promise<ReceiptPage> => {
      const { receipts, cursor } = await rest.get<{ receipts: RawReceipt[]; cursor: string | null }>(
        Routes.billing.history,
        { query: { before, limit } },
      );

      return { receipts: receipts.map(toReceipt), cursor };
    },

    getInvoiceLinks: (paymentId: string): Promise<InvoiceLinks> => {
      return rest.get(Routes.billing.invoiceLinks, { query: { payment_id: paymentId } });
    },
  };
};
