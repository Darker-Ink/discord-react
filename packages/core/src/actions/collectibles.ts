import { Routes } from '@core/constants';
import type { CollectibleProduct } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** Profiles only name the effect and the frame they have. This gets what they look like. */
export const createCollectibleActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  return {
    load: createLoader<CollectibleProduct>(context, {
      get: (skuId) => stores.collectibles.getState().products[skuId],
      set: (skuId, product) => dispatcher.dispatch('COLLECTIBLE_PRODUCT_CHANGE', { skuId, product }),

      request: (skuId) => {
        const { locale } = stores.userSettings.getState().settings?.localization ?? {};

        return rest.get(Routes.collectibles.product(skuId), { query: { locale: locale?.value || 'en-US' } });
      },
    }),
  };
};
