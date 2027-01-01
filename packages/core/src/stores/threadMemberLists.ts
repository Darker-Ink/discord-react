import type { StoreApi } from 'zustand/vanilla';
import { groupMembers } from '@core/memberLists/groupMembers';
import { isEqual } from '@core/lib';
import type { MemberList } from '@core/types';
import { createDerivedStore } from './createDerivedStore';
import type { CurrentUserState } from './currentUser';
import type { GuildsState } from './guilds';
import type { MembersState } from './members';
import type { OwnPresenceState } from './ownPresence';
import { getPresence, type PresencesState } from './presences';
import type { ThreadMembersState } from './threadMembers';
import type { UsersState } from './users';

export interface ThreadMemberListsState {
  /** By thread id, in the same form as the lists of channels. */
  lists: Record<string, MemberList>;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  users: StoreApi<UsersState>;
  guilds: StoreApi<GuildsState>;
  members: StoreApi<MembersState>;
  presences: StoreApi<PresencesState>;
  ownPresence: StoreApi<OwnPresenceState>;
  threadMembers: StoreApi<ThreadMembersState>;
}

const EMPTY: ThreadMemberListsState = { lists: {} };

/** The gateway only says who is in a thread, the groups are up to the client. */
export const createThreadMemberListsStore = (stores: UsedStores) => {
  const { currentUser, users, guilds, members, presences, ownPresence, threadMembers } = stores;
  const sources = [currentUser, users, guilds, members, presences, ownPresence, threadMembers];

  const createIsOnline = (guildId: string) => {
    const ownId = currentUser.getState().user?.id;
    const ownStatus = ownPresence.getState().status;
    const state = presences.getState();

    return (userId: string) => {
      return userId === ownId ? ownStatus !== 'invisible' : getPresence(state, userId, guildId) !== undefined;
    };
  };

  const createList = (guildId: string, userIds: string[]) => {
    const guild = guilds.getState().guilds[guildId];

    return (
      guild &&
      groupMembers(userIds, {
        guild,
        users: users.getState().users,
        members: members.getState().members[guildId] ?? {},
        isOnline: createIsOnline(guildId),
      })
    );
  };

  return createDerivedStore<ThreadMemberListsState>(sources, EMPTY, (previous) => {
    const threads = Object.entries(threadMembers.getState().threads);

    if (threads.length === 0) {
      return EMPTY;
    }

    const entries = threads.flatMap(([threadId, { guildId, userIds }]) => {
      const list = createList(guildId, userIds);
      const known = previous.lists[threadId];

      return list ? [[threadId, isEqual(list, known) ? known : list] as const] : [];
    });

    return { lists: Object.fromEntries(entries) };
  });
};
