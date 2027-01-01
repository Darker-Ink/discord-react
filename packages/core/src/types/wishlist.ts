import type { APIApplication } from 'discord-api-types/v10';

/** Something from Discord's shop or the shop of a game. Only what this client uses itself is typed. */
export interface WishlistSku {
  id: string;
  name: string;
  application_id: string;
  product_line: number;

  /** For bundles that have a picture of their own. */
  preview_asset_paths?: { fg_static?: string | null; fg_animated?: string | null } | null;

  /** The pictures of things in games. */
  thumbnail_asset_id?: string | null;

  tenant_metadata?: {
    social_layer?: { card_image_asset_id?: string | null; card_background_image_asset_id?: string | null } | null;
  } | null;

  [name: string]: unknown;
}

/** A decoration, an effect, a nameplate or a frame. Its other fields depend on `type`. */
export interface WishlistCollectible {
  /** One of `CollectibleType`. */
  type: number;

  sku_id: string;
  asset?: string;
  label?: string;
  [name: string]: unknown;
}

export interface WishlistItem {
  sku_id: string;
  sku_name: string;

  /** One of `SkuProductLine`. */
  sku_product_line: number;

  sku?: WishlistSku | null;

  /** For a single decoration or the like. Bundles have `bundle_items`. */
  collectibles_item?: WishlistCollectible | null;

  bundle_items?: WishlistCollectible[] | null;

  /** The owner of the wishlist has it by now. */
  is_owned?: boolean;

  /** Who gave it to them. */
  gifter_user_id?: string | null;

  added_at?: string | null;

  /** When it leaves the shop. */
  shop_unpublished_at?: string | null;
}

export interface Wishlist {
  id: string;
  user_id: string;
  wishlist_items: WishlistItem[];

  /** The games that the items are from. */
  applications?: APIApplication[] | null;
}

/** What a profile says about one of someone's wishlists. */
export interface WishlistSettings {
  /** One of `WishlistVisibility`. */
  visibility: number;

  /** Changes with its items. */
  updated_at?: string | null;
}

/** Until when the user has seen the parts of someone's profile. */
export interface ProfileReadState {
  sections: Partial<Record<'wishlist' | 'widgets', { acked_at?: string | null } | null>>;
}
