/** The first and last row. */
export type RowRange = [first: number, last: number];

/** Discord only gives out ranges of this size. */
const RANGE_SIZE = 100;

/** Goes with a list whose scroll position isn't known yet. */
export const FIRST_ROWS: RowRange[] = [[0, RANGE_SIZE - 1]];

/**
 * The parts of a member list to load while these rows are visible, with half a screen more on both sides. The first one
 * is always in it, it's what the user goes back to.
 */
export const getMemberListRanges = (firstRow: number, lastRow: number): RowRange[] => {
  const margin = Math.ceil((lastRow - firstRow + 1) / 2);
  const firstRange = Math.floor(Math.max(firstRow - margin, 0) / RANGE_SIZE);
  const lastRange = Math.floor((lastRow + margin) / RANGE_SIZE);
  const visible = Array.from({ length: lastRange - firstRange + 1 }, (_, index) => firstRange + index);

  return [...new Set([0, ...visible])].map((range) => [range * RANGE_SIZE, (range + 1) * RANGE_SIZE - 1]);
};
