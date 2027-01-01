import { ME, Routes } from '@core/constants';
import { getGiftGroupKey } from '@core/gifts';
import { toLoaded } from '@core/lib';
import type { GiftCode, Giftable } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** One kind of thing that the user can give away. */
export interface GiftKind {
  skuId: string;
  planId: string | null;
}

/**
 * Accepts gifts and makes links for those that the user already has. Nothing in here may send a way to pay: gifts that
 * need one are accepted on Discord's own page.
 */
export const createGiftActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const request = (code: string) => {
    return rest.get<GiftCode>(Routes.gifts.root(code), {
      query: { with_application: false, with_subscription_plan: true },
    });
  };

  const load = createLoader<GiftCode>(context, {
    get: (code) => stores.gifts.getState().gifts[code],
    set: (code, gift) => dispatcher.dispatch('GIFT_CHANGE', { code, gift }),
    request,
  });

  const loadGiftables = createLoader<Giftable[]>(context, {
    get: () => stores.gifts.getState().giftables,
    set: (_key, giftables) => dispatcher.dispatch('GIFTABLES_CHANGE', { giftables }),

    request: () => {
      return rest.get(Routes.gifts.all, { query: { country_code: stores.account.getState().countryCode } });
    },
  });

  const loadLinks = createLoader<GiftCode[]>(context, {
    get: (key) => stores.gifts.getState().links[key],
    set: (key, links) => dispatcher.dispatch('GIFT_LINKS_CHANGE', { key, links }),

    request: (key) => {
      const [skuId, planId] = key.split(':');

      return rest.get(Routes.gifts.links, { query: { sku_id: skuId, subscription_plan_id: planId || undefined } });
    },
  });

  const refreshGiftables = () => {
    if (stores.gifts.getState().giftables.value) {
      void loadGiftables(ME, { force: true });
    }
  };

  dispatcher.subscribe('ENTITLEMENT_CREATE', refreshGiftables);
  dispatcher.subscribe('ENTITLEMENT_UPDATE', refreshGiftables);
  dispatcher.subscribe('ENTITLEMENT_DELETE', refreshGiftables);

  return {
    /** Gets what a gift link gives. Once is enough for the chat. */
    load,

    /** Asks Discord again, for a code that someone typed. Rejects when there's no such gift. */
    lookUp: async (code: string) => {
      const gift = await request(code);

      dispatcher.dispatch('GIFT_CHANGE', { code: gift.code, gift: toLoaded(gift) });

      return gift;
    },

    /** Takes the gift. `channelId` is where its link was. Rejects with the reason when that's not possible. */
    accept: async (code: string, channelId: string | null = null) => {
      dispatcher.dispatch('GIFT_ACCEPT_START', { code });

      try {
        await rest.post(Routes.gifts.accept(code), { body: { channel_id: channelId } });
        dispatcher.dispatch('GIFT_ACCEPTED', { code });
      } catch (error) {
        dispatcher.dispatch('GIFT_ACCEPT_FAILED', { code, error });

        throw error;
      }
    },

    loadGiftables: (options?: { force?: boolean }) => loadGiftables(ME, options),

    loadLinks: ({ skuId, planId }: GiftKind, options?: { force?: boolean }) => {
      return loadLinks(getGiftGroupKey(skuId, planId), options);
    },

    /** Makes a link for a gift that the user has. It costs nothing. */
    createLink: async ({ skuId, planId }: GiftKind, style: number | null) => {
      const link = await rest.post<GiftCode>(Routes.gifts.links, {
        body: { sku_id: skuId, subscription_plan_id: planId, gift_style: style },
      });

      const key = getGiftGroupKey(skuId, planId);
      const known = stores.gifts.getState().links[key]?.value ?? [];

      dispatcher.dispatch('GIFT_LINKS_CHANGE', { key, links: toLoaded([...known, link]) });

      return link;
    },

    /** The link stops working. The user still has the gift. */
    revokeLink: async (code: string) => {
      await rest.delete(Routes.gifts.link(code));
      dispatcher.dispatch('GIFT_LINK_REVOKED', { code });
    },
  };
};
