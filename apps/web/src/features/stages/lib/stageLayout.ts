import { TILE_RATIO } from '@/features/call';

/** Left and right of everything, in pixels. */
const PADDING = 16;

/** The scrollbar needs it, in pixels. */
const SPARE = 16;

const GAP = 8;

/** In pixels. */
export const AUDIENCE_TILE_WIDTH = 102;

/** From this width on there's one more tile next to each other, in pixels. */
const COLUMN_WIDTHS = [424, 624, 824];

/** How large the people on a stage are. */
export const getStageLayout = (width: number) => {
  const columns = 1 + COLUMN_WIDTHS.filter((minWidth) => width >= minWidth).length;
  const space = width - 2 * PADDING;
  const tileWidth = Math.max(0, Math.floor((space - SPARE) / columns));

  return {
    columns,
    tileWidth,
    tileHeight: Math.floor(tileWidth / TILE_RATIO),

    /** Of the one that's over the others. */
    getFocusedWidth: (isLarge: boolean) => (isLarge ? space : Math.min(space - 2 * PADDING, 3 * tileWidth + GAP)),
  };
};
