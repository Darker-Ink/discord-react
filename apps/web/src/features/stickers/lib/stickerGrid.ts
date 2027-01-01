/** In pixels. Narrow pickers have smaller stickers. */
const SIZES = { normal: 96, small: 80 };
const GAPS = { normal: 12, small: 4 };
const NARROW = 360;

/** Under this width they move on their own. */
const ALWAYS_MOVING = 446;

/** Around a sticker. */
const PADDING = 1;

/** Under each row. */
const ROW_GAP = 12;

const LIST_PADDING = 8;
const SCROLLBAR = 8;

export const getStickerGrid = (listWidth: number) => {
  const width = listWidth - LIST_PADDING - SCROLLBAR;
  const kind = width > NARROW ? 'normal' : 'small';
  const size = SIZES[kind];
  const tile = size + 2 * PADDING;
  const columns = Math.max(Math.floor((width + GAPS[kind]) / (tile + GAPS[kind])), 1);

  return {
    size,
    tile,
    columns,
    gap: Math.floor(Math.max(GAPS[kind], (width - tile * columns) / (columns - 1))),
    rowHeight: tile + ROW_GAP,
    isAlwaysMoving: width <= ALWAYS_MOVING,
  };
};

export type StickerGrid = ReturnType<typeof getStickerGrid>;

export const toRows = <T>(items: T[], columns: number) => {
  return Array.from({ length: Math.ceil(items.length / columns) }, (_, row) =>
    items.slice(row * columns, (row + 1) * columns),
  );
};
