import type { MasonryLayout } from './masonry';

const SIDES: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };
const ROWS: Partial<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1 };

export const isMoveKey = (key: string) => key in SIDES || key in ROWS;

/** The item that an arrow key goes to, from one or from none. To the side it's the one at about the same height. */
export const moveInMasonry = ({ grid, boxes }: MasonryLayout, from: number | null, key: string): number | null => {
  if (from === null) {
    return grid.at(0)?.at(0) ?? null;
  }

  const column = grid.findIndex((items) => items.includes(from));
  const row = grid[column].indexOf(from);
  const side = SIDES[key];

  if (side === undefined) {
    return grid[column].at(Math.max(row + (ROWS[key] ?? 0), 0)) ?? from;
  }

  const next = (column + side + grid.length) % grid.length;
  const getDistance = (item: number) => Math.abs(boxes[item].top - boxes[from].top);

  const closest = grid[next].reduce((best, item, index, items) => {
    return getDistance(item) < getDistance(items[best]) ? index : best;
  }, 0);

  // Past the edge it goes on in the row above or below.
  const shift = next === column + side ? 0 : side;

  return grid[next].at(Math.max(closest + shift, 0)) ?? from;
};
