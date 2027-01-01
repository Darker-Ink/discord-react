import type { Entitlement } from './library';

/** What a gift is, as the store describes it. */
export interface GiftListing {
  id: string;
  tagline?: string | null;
  thumbnail?: { id: string; mime_type?: string | null } | null;

  sku: {
    id: string;
    name: string;
    application_id: string;
    type?: number;
    preorder_release_at?: string | null;
    preorder_approximate_release_date?: string | null;
  };
}

export interface GiftPlan {
  id: string;
  name?: string;

  /** See `PlanInterval`. */
  interval: number;

  interval_count: number;

  sku_id?: string;
}

/** A link that gives something to whoever accepts it. */
export interface GiftCode {
  code: string;
  sku_id: string;
  application_id?: string | null;
  uses: number;
  max_uses: number;

  /** Whether the user is one of those who accepted it. */
  redeemed: boolean;

  expires_at?: string | null;

  /** See `GiftCodeFlags`. */
  flags?: number;

  /** The user who made it. Missing for those from Discord. */
  user?: { id: string; username: string; global_name?: string | null; discriminator?: string } | null;

  /** Only for Nitro. */
  subscription_plan_id?: string | null;

  subscription_plan?: GiftPlan | null;

  /** How the box looks. */
  gift_style?: number | null;

  store_listing?: GiftListing | null;

  /** For offers of other companies, which are claimed on a page of their own. */
  promotion?: { id: string } | null;
}

/** A gift that the user bought and can still give away. */
export interface Giftable extends Entitlement {
  /** Missing for those that don't come from a campaign. */
  gift_code_batch_id?: string | null;

  gift_style?: number | null;
  sku?: { id: string; name: string; application_id: string } | null;
}
