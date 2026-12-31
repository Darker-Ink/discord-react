import type { MemberListItem, MemberListOperation } from '@core/events';
import { omit } from '@core/lib';
import type { MemberList } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MemberListsState {
  /** Server id, then the list's id from `getMemberListId`. */
  lists: Record<string, Record<string, MemberList>>;
}

type Rows = MemberList['rows'];

const toRow = ({ member }: MemberListItem) => member?.user?.id ?? null;

/** Changes `rows`. */
const applyOperation = (rows: Rows, operation: MemberListOperation) => {
  switch (operation.op) {
    case 'SYNC':
      operation.items.forEach((item, index) => {
        rows[operation.range[0] + index] = toRow(item);
      });

      break;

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

export const createMemberListsStore = createEventStore<MemberListsState>({
  initialState: { lists: {} },
  handlers: {
    READY: () => ({ lists: {} }),

    GUILD_MEMBER_LIST_UPDATE: ({ lists }, { guild_id: guildId, id, groups, ops }) => {
      const rows = [...(lists[guildId]?.[id]?.rows ?? [])];
      const total = groups.reduce((sum, { count }) => sum + count + 1, 0);

      for (const operation of ops) {
        applyOperation(rows, operation);
      }

      rows.length = Math.min(rows.length, total);

      return { lists: { ...lists, [guildId]: { ...lists[guildId], [id]: { groups, rows } } } };
    },

    GUILD_DELETE: ({ lists }, { id }) => ({ lists: omit(lists, id) as MemberListsState['lists'] }),
    LOGOUT: () => ({ lists: {} }),
  },
});
