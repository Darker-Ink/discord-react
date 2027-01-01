import type { Loadable } from '@core/lib';
import type { GiftCode, Giftable } from '@core/types';

export interface GiftClientEvents {
  /** What a gift link gives. */
  GIFT_CHANGE: { code: string; gift: Loadable<GiftCode> };

  GIFT_ACCEPT_START: { code: string };
  GIFT_ACCEPTED: { code: string };
  GIFT_ACCEPT_FAILED: { code: string; error: unknown };

  /** What the user bought to give away. */
  GIFTABLES_CHANGE: { giftables: Loadable<Giftable[]> };

  /** The links that the user made. `key` is for the thing that they give away, see `getGiftGroupKey`. */
  GIFT_LINKS_CHANGE: { key: string; links: Loadable<GiftCode[]> };

  GIFT_LINK_REVOKED: { code: string };
}
