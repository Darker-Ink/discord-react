import { omit } from '@core/lib';
import { applyOperations } from '@core/memberLists/applyOperations';
import type { MemberList } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MemberListsState {
  /** Server id, then the list's id from `getMemberListId`. */
  lists: Record<string, Record<string, MemberList>>;
}

export const createMemberListsStore = createEventStore<MemberListsState>({
  initialState: { lists: {} },
  handlers: {
    READY: () => ({ lists: {} }),

    GUILD_MEMBER_LIST_UPDATE: ({ lists }, { guild_id: guildId, id, groups, ops }) => ({
      lists: {
        ...lists,
        [guildId]: { ...lists[guildId], [id]: applyOperations(lists[guildId]?.[id], groups, ops) },
      },
    }),

    GUILD_DELETE: ({ lists }, { id }) => ({ lists: omit(lists, id) }),
    LOGOUT: () => ({ lists: {} }),
  },
});
