import { keyById, type Loadable } from '@core/lib';
import type { Sticker, StickerPack } from '@core/types';
import { createEventStore } from './createEventStore';

export interface StickerPacksState {
  /** Discord's own stickers, in the order of the picker. */
  packs: Loadable<StickerPack[]>;

  /** Stickers from the packs, and others that were asked for one by one. By id. */
  stickers: Record<string, Sticker>;
}

const EMPTY: StickerPacksState = { packs: { isLoading: false }, stickers: {} };

export const createStickerPacksStore = createEventStore<StickerPacksState>({
  initialState: EMPTY,
  handlers: {
    STICKER_PACKS_CHANGE: ({ stickers }, { packs }) => ({
      packs,
      stickers: packs.value ? { ...stickers, ...keyById(packs.value.flatMap((pack) => pack.stickers)) } : stickers,
    }),

    STICKERS_LOADED: ({ stickers }, { stickers: added }) => ({ stickers: { ...stickers, ...keyById(added) } }),

    LOGOUT: () => EMPTY,
  },
});
