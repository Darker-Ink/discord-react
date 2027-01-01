import type { Guild, Sticker, StickerPack } from '@discord/core';

interface Section {
  /** What a folded one is saved under. */
  key: string;

  stickers: Sticker[];

  /** All of its stickers need Nitro. */
  isLocked?: boolean;

  /** Has a tile to upload one more. */
  canAdd?: boolean;
}

export type StickerSection = Section &
  (
    | { type: 'favorites' | 'frequent' | 'found' | 'foundLocked' }
    | { type: 'guild'; guild: Guild }
    | { type: 'pack'; pack: StickerPack }
  );

/** A place in the grid: a sticker, or what uploads one to a server. */
export type StickerCell = { type: 'sticker'; sticker: Sticker } | { type: 'add'; guild: Guild };

export const getCells = (section: StickerSection): StickerCell[] => {
  const cells = section.stickers.map((sticker): StickerCell => ({ type: 'sticker', sticker }));

  return section.type === 'guild' && section.canAdd && cells.length > 0
    ? [...cells, { type: 'add', guild: section.guild }]
    : cells;
};

/** The sticker that stands for a pack. */
export const getCoverSticker = ({ stickers, cover_sticker_id: coverId }: StickerPack): Sticker | undefined => {
  return stickers.find(({ id }) => id === coverId) ?? stickers.at(0);
};
