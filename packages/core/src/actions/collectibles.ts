import { Routes } from '@core/constants';
import type { CollectibleProduct, CollectiblePurchase } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

const VARIANTS_IN_GROUPS = 2;

/** Profiles only name the effect and the frame they have. This gets what they look like. */
export const createCollectibleActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const loadPurchases = createLoader<CollectiblePurchase[]>(context, {
    get: () => stores.collectibles.getState().purchases,
    set: (_, purchases) => dispatcher.dispatch('COLLECTIBLE_PURCHASES_CHANGE', { purchases }),

    // Variants come under the product that they're variants of.
    request: () => rest.get(Routes.collectibles.purchases, { query: { variants_return_style: VARIANTS_IN_GROUPS } }),
  });

  return {
    load: createLoader<CollectibleProduct>(context, {
      get: (skuId) => stores.collectibles.getState().products[skuId],
      set: (skuId, product) => dispatcher.dispatch('COLLECTIBLE_PRODUCT_CHANGE', { skuId, product }),

      request: (skuId) => {
        const { locale } = stores.userSettings.getState().settings?.localization ?? {};

        return rest.get(Routes.collectibles.product(skuId), { query: { locale: locale?.value || 'en-US' } });
      },
    }),

    /** What the user has from the shop. They may have bought more since, so it asks each time. */
    loadPurchases: () => loadPurchases('', { force: true }),
  };
};
