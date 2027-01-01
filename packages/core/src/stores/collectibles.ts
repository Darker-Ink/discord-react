import type { Loadable } from '@core/lib';
import type { CollectibleProduct } from '@core/types';
import { createEventStore } from './createEventStore';

export interface CollectiblesState {
  /** By SKU, for those it was loaded for. */
  products: Record<string, Loadable<CollectibleProduct>>;
}

export const createCollectiblesStore = createEventStore<CollectiblesState>({
  initialState: { products: {} },
  handlers: {
    COLLECTIBLE_PRODUCT_CHANGE: ({ products }, { skuId, product }) => ({ products: { ...products, [skuId]: product } }),
    LOGOUT: () => ({ products: {} }),
  },
});
