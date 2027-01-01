import type { Loadable } from '@core/lib';
import type { SoundCatalog } from '@core/stores';
import type { Sticker, StickerPack } from '@core/types';

export interface ExpressionClientEvents {
  STICKER_PACKS_CHANGE: { packs: Loadable<StickerPack[]> };

  /** Ones that were asked for by id. */
  STICKERS_LOADED: { stickers: Sticker[] };

  SOUND_CATALOG_CHANGE: { catalog: Loadable<SoundCatalog> };

  TOP_EXPRESSIONS_CHANGE: { kind: 'emojis' | 'sounds'; guildId: string; ids: Loadable<string[]> };
}
