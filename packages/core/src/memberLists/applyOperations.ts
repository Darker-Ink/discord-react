import type { MemberListItem, MemberListOperation } from '@core/events';
import type { MemberList, MemberListGroup } from '@core/types';

type Rows = MemberList['rows'];

const toRow = ({ member }: MemberListItem) => member?.user?.id ?? null;

/** Someone who moved is still in their old row when Discord doesn't keep that part of the list up to date for us. */
const removeOldRows = (rows: Rows, start: number, synced: Rows) => {
  const moved = new Set(synced);

  rows.forEach((userId, index) => {
    if (userId && (index < start || index >= start + synced.length) && moved.has(userId)) {
      delete rows[index];
    }
  });
};

/** Changes `rows`. */
const applyOperation = (rows: Rows, operation: MemberListOperation) => {
  switch (operation.op) {
    case 'SYNC': {
      const [start] = operation.range;
      const synced = operation.items.map(toRow);

      synced.forEach((row, index) => {
        rows[start + index] = row;
      });

      removeOldRows(rows, start, synced);

      break;
    }

    case 'INVALIDATE':
      for (let index = operation.range[0]; index <= operation.range[1] && index < rows.length; index++) {
        delete rows[index];
      }

      break;

    case 'INSERT':
      // `splice` would add it to the end when what's before it isn't loaded.
      if (operation.index > rows.length) {
        rows.length = operation.index;
      }

      rows.splice(operation.index, 0, toRow(operation.item));

      break;

    case 'UPDATE':
      rows[operation.index] = toRow(operation.item);

      break;

    case 'DELETE':
      rows.splice(operation.index, 1);

      break;
  }
};

/** The list after the changes, which Discord sends in the order they have to be made in. */
export const applyOperations = (
  list: MemberList | undefined,
  groups: MemberListGroup[],
  operations: MemberListOperation[],
): MemberList => {
  // Unlike with a spread, rows that aren't loaded stay empty.
  const rows = list?.rows.slice() ?? [];

  for (const operation of operations) {
    applyOperation(rows, operation);
  }

  const total = groups.reduce((sum, { count }) => sum + count + 1, 0);

  rows.length = Math.min(rows.length, total);

  return { groups, rows, total };
};
