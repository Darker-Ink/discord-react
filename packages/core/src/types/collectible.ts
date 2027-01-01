import type { WishlistCollectible } from './wishlist';

/** Something from the shop. Only what this client uses itself is typed. */
export interface CollectibleProduct {
  sku_id: string;
  name: string;

  /** What's in it, more than one for bundles. */
  items: WishlistCollectible[];

  [name: string]: unknown;
}
