import { TILE_RATIO } from './tileSize';

/** Between two tiles, in pixels. */
export const TILE_GAP = 8;

/** More don't fit on the screen at once. The rest is below. */
const MAX_VISIBLE = 25;

export interface GridLayout {
  tileWidth: number;
  columns: number;
  rows: number;
}

const countColumns = (tileWidth: number, width: number) => {
  return Math.max(1, Math.floor((width - tileWidth) / (tileWidth + TILE_GAP)) + 1);
};

const countTiles = (tileWidth: number, width: number, height: number, round: (value: number) => number) => {
  const tileHeight = tileWidth / TILE_RATIO;
  const rows = round((height - tileHeight) / (tileHeight + TILE_GAP)) + 1;

  return countColumns(tileWidth, width) * rows;
};

/** The last number in a row that fits, where everything before it fits too. */
const findLargest = (min: number, max: number, fits: (value: number) => boolean) => {
  let low = min;
  let high = max;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);

    if (fits(middle)) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  return low - 1;
};

/** The largest tiles of which all fit in a space, or with many people, the ones of which enough do. */
export const getGridLayout = (count: number, width: number, height: number): GridLayout => {
  const fits = (tileWidth: number) => {
    return count > MAX_VISIBLE
      ? countTiles(tileWidth, width, height, Math.ceil) > MAX_VISIBLE
      : countTiles(tileWidth, width, height, Math.floor) >= count;
  };

  const tileWidth = Math.max(0, findLargest(Math.floor(width / MAX_VISIBLE), width, fits));
  const columns = countColumns(tileWidth, width);

  return { tileWidth, columns, rows: Math.ceil(count / columns) };
};
