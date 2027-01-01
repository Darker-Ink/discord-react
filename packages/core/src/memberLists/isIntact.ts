import type { MemberList } from '@core/types';
import type { RowRange } from './ranges';
import { getMemberListSections } from './sections';

/** False when rows in these ranges are missing or in the wrong place, which happens when a change got lost. */
export const isIntact = ({ groups, rows, total }: MemberList, ranges: RowRange[]) => {
  const headerRows = new Set(getMemberListSections(groups).map(({ headerRow }) => headerRow));
  const seen = new Set<string>();

  return ranges.every(([first, last]) => {
    for (let index = first; index <= last && index < total; index++) {
      const row = rows[index];

      if (row === undefined || (row === null) !== headerRows.has(index) || (row && seen.has(row))) {
        return false;
      }

      if (row) {
        seen.add(row);
      }
    }

    return true;
  });
};
