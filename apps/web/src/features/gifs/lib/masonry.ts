export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface MasonryOptions {
  /** How many items there are. */
  count: number;

  /** Of everything, in pixels. */
  width: number;

  maxColumns: number;
  getHeight: (index: number, width: number) => number;
}

export interface MasonryLayout {
  columns: number;

  /** Where each item is. */
  boxes: Box[];

  /** The items in each column, from top to bottom. */
  grid: number[][];

  /** Without a gap under it. */
  height: number;
}

/** In pixels, between the items and around them. */
export const MASONRY_GAP = 12;

const MIN_COLUMN_WIDTH = 200;

export const getColumnCount = (width: number, max: number) => {
  return Math.min(Math.max(Math.floor(width / MIN_COLUMN_WIDTH), 1), max);
};

/** Puts each item under the shortest column. */
export const layOutMasonry = ({ count, width, maxColumns, getHeight }: MasonryOptions): MasonryLayout => {
  const columns = getColumnCount(width, maxColumns);
  const itemWidth = (width - MASONRY_GAP * (columns + 1)) / columns;
  const grid: number[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(MASONRY_GAP);

  const boxes = Array.from({ length: count }, (_, index) => {
    const column = heights.indexOf(Math.min(...heights));

    const box = {
      top: heights[column],
      left: MASONRY_GAP + column * (itemWidth + MASONRY_GAP),
      width: itemWidth,
      height: getHeight(index, itemWidth),
    };

    grid[column].push(index);
    heights[column] += box.height + MASONRY_GAP;

    return box;
  });

  return { columns, boxes, grid, height: Math.max(...heights) - MASONRY_GAP };
};
