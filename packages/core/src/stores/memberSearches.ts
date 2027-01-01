import { keyBy, omit, updateKey } from '@core/lib';
import type { MemberOrigin, MemberSearch } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MemberSearchesState {
  /** By server id, for servers whose members page was opened. */
  searches: Record<string, MemberSearch>;

  /** Server id, then user id. */
  origins: Record<string, Record<string, MemberOrigin>>;
}

const EMPTY: MemberSearchesState = { searches: {}, origins: {} };

const removePerson = (search: MemberSearch, userId: string): MemberSearch => {
  const userIds = search.userIds.filter((id) => id !== userId);
  const isResult = userIds.length < search.userIds.length;

  return {
    ...search,
    userIds,
    total: search.total - Number(isResult),
    newUserIds: search.newUserIds.filter((id) => id !== userId),
  };
};

const addNewPerson = (search: MemberSearch, userId: string): MemberSearch => {
  return search.userIds.includes(userId) || search.newUserIds.includes(userId)
    ? search
    : { ...search, newUserIds: [userId, ...search.newUserIds] };
};

export const createMemberSearchesStore = createEventStore<MemberSearchesState>({
  initialState: EMPTY,
  handlers: {
    MEMBER_SEARCH_START: ({ searches }, { guildId, search }) => ({ searches: { ...searches, [guildId]: search } }),

    MEMBER_SEARCH_UPDATE: ({ searches }, { guildId, changes }) => ({
      searches: updateKey(searches, guildId, (search) => ({ ...search, ...changes })),
    }),

    MEMBER_ORIGINS_LOADED: ({ origins }, { guildId, origins: loaded }) => ({
      origins: { ...origins, [guildId]: { ...origins[guildId], ...keyBy(loaded, ({ user_id: id }) => id) } },
    }),

    GUILD_MEMBER_ADD: ({ searches }, { guild_id: guildId, user }) => ({
      searches: updateKey(searches, guildId, (search) => addNewPerson(search, user.id)),
    }),

    GUILD_MEMBER_REMOVE: ({ searches }, { guild_id: guildId, user }) => ({
      searches: updateKey(searches, guildId, (search) => removePerson(search, user.id)),
    }),

    GUILD_DELETE: ({ searches, origins }, { id }) => ({ searches: omit(searches, id), origins: omit(origins, id) }),
    LOGOUT: () => EMPTY,
  },
});
