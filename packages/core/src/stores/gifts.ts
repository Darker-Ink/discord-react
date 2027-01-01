import { ErrorCode } from '@core/constants';
import { updateLoaded, type Loadable } from '@core/lib';
import { APIError } from '@core/rest';
import type { GiftCode, Giftable } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GiftsState {
  /** By the code in the link. */
  gifts: Record<string, Loadable<GiftCode>>;

  /** Gifts that are being accepted at the moment. */
  acceptingCodes: string[];

  /** What the user bought to give away. */
  giftables: Loadable<Giftable[]>;

  /** The links that the user made, by what they give away. */
  links: Record<string, Loadable<GiftCode[]>>;
}

const EMPTY: GiftsState = {
  gifts: {},
  acceptingCodes: [],
  giftables: { isLoading: false },
  links: {},
};

const without = (codes: string[], removed: string) => codes.filter((code) => code !== removed);

const updateLinks = ({ links }: GiftsState, update: (links: GiftCode[]) => GiftCode[]) => {
  return Object.keys(links).reduce((changed, key) => updateLoaded(changed, key, update), links);
};

/** What a refusal says about the gift. */
const applyError = (state: GiftsState, code: string, error: unknown): GiftsState['gifts'] => {
  const errorCode = error instanceof APIError ? error.code : undefined;

  if (errorCode === ErrorCode.UnknownGift) {
    return { ...state.gifts, [code]: { isLoading: false, error } };
  }

  if (errorCode === ErrorCode.GiftAlreadyClaimed) {
    return updateLoaded(state.gifts, code, (gift) => ({ ...gift, uses: gift.max_uses }));
  }

  return state.gifts;
};

export const createGiftsStore = createEventStore<GiftsState>({
  initialState: EMPTY,
  handlers: {
    GIFT_CHANGE: ({ gifts }, { code, gift }) => ({ gifts: { ...gifts, [code]: gift } }),

    GIFT_ACCEPT_START: ({ acceptingCodes }, { code }) => ({ acceptingCodes: [...acceptingCodes, code] }),

    GIFT_ACCEPTED: (state, { code }) => ({
      gifts: updateLoaded(state.gifts, code, (gift) => ({ ...gift, redeemed: true, uses: gift.uses + 1 })),
      acceptingCodes: without(state.acceptingCodes, code),
    }),

    GIFT_ACCEPT_FAILED: (state, { code, error }) => ({
      gifts: applyError(state, code, error),
      acceptingCodes: without(state.acceptingCodes, code),
    }),

    GIFT_CODE_UPDATE: (state, { code, uses }) => ({
      gifts: updateLoaded(state.gifts, code, (gift) => ({ ...gift, uses })),
      links: updateLinks(state, (links) => links.map((link) => (link.code === code ? { ...link, uses } : link))),
    }),

    GIFTABLES_CHANGE: (_state, { giftables }) => ({ giftables }),

    GIFT_LINKS_CHANGE: ({ links }, { key, links: changed }) => ({ links: { ...links, [key]: changed } }),

    GIFT_LINK_REVOKED: (state, { code }) => ({
      links: updateLinks(state, (links) => links.filter((link) => link.code !== code)),
    }),

    LOGOUT: () => EMPTY,
  },
});
