import type { RowRange } from '@discord-react/core';

/** Discord only gives out ranges of this size. */
const RANGE_SIZE = 100;

/** The parts of the list to load for these rows. The first one is always in it, it's what the user goes back to. */
export const getRanges = (firstRow: number, lastRow: number): RowRange[] => {
  const firstRange = Math.floor(Math.max(firstRow, 0) / RANGE_SIZE);
  const lastRange = Math.max(Math.floor(lastRow / RANGE_SIZE), firstRange);
  const visible = Array.from({ length: lastRange - firstRange + 1 }, (_, index) => firstRange + index);

  return [...new Set([0, ...visible])].map((range) => [range * RANGE_SIZE, (range + 1) * RANGE_SIZE - 1]);
};
