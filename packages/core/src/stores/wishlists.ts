import type { Loadable } from '@core/lib';
import type { Wishlist } from '@core/types';
import { createEventStore } from './createEventStore';

export interface WishlistsState {
  /** By the wishlist's id, which is in its owner's profile. Its `loadedAt` is 0 when something changed since. */
  wishlists: Record<string, Loadable<Wishlist>>;
}

const has = ({ user_id: ownerId, wishlist_items: items }: Wishlist, userId: string, skuId: string) => {
  return ownerId === userId && items.some(({ sku_id: id }) => id === skuId);
};

export const createWishlistsStore = createEventStore<WishlistsState>({
  initialState: { wishlists: {} },
  handlers: {
    WISHLIST_CHANGE: ({ wishlists }, { wishlistId, wishlist }) => ({
      wishlists: { ...wishlists, [wishlistId]: wishlist },
    }),

    WISHLIST_ITEM_PURCHASED: (state, { recipient_id: userId, sku_id: skuId }) => {
      const bought = Object.entries(state.wishlists).filter(([, { value }]) => value && has(value, userId, skuId));

      return bought.length === 0
        ? state
        : {
            wishlists: {
              ...state.wishlists,
              ...Object.fromEntries(bought.map(([id, wishlist]) => [id, { ...wishlist, loadedAt: 0 }])),
            },
          };
    },

    LOGOUT: () => ({ wishlists: {} }),
  },
});
