import type { Loadable } from '@core/lib';
import type { CollectibleProduct, CollectiblePurchase } from '@core/types';
import { createEventStore } from './createEventStore';

export interface CollectiblesState {
  /** By SKU, for those it was loaded for. */
  products: Record<string, Loadable<CollectibleProduct>>;

  /** What the user has. Missing until it's asked for. */
  purchases?: Loadable<CollectiblePurchase[]>;
}

export const createCollectiblesStore = createEventStore<CollectiblesState>({
  initialState: { products: {} },
  handlers: {
    COLLECTIBLE_PRODUCT_CHANGE: ({ products }, { skuId, product }) => ({ products: { ...products, [skuId]: product } }),
    COLLECTIBLE_PURCHASES_CHANGE: (_, { purchases }) => ({ purchases }),
    LOGOUT: () => ({ products: {}, purchases: undefined }),
  },
});
