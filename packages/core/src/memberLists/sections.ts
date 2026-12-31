import type { MemberListGroup } from '@core/types';

export interface MemberListSection extends MemberListGroup {
  /** The row of its header. */
  headerRow: number;

  /** The row of its first person. */
  firstRow: number;
}

/** Where each group is in the rows of its list. */
export const getMemberListSections = (groups: MemberListGroup[]): MemberListSection[] => {
  let nextRow = 0;

  return groups.map(({ id, count }) => {
    const headerRow = nextRow;

    nextRow += count + 1;

    return { id, count, headerRow, firstRow: headerRow + 1 };
  });
};
