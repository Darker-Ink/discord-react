import type { Role } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';

export interface RoleMember {
  user: Person;
  name: string;
  hasRole: boolean;
}

/** Gets members whose name starts with `query`. */
export const findMembers = (guildId: string, query: string) => {
  client.members.find([guildId], query, { limit: 200, presences: false });
};

/** The known members of a server, by name. Loads the ones with the role, 100 at most, and more that match `query`. */
export const useRoleMembers = (guildId: string, { id: roleId }: Role, query: string) => {
  const members = useClientStore('members', (state) => state.members[guildId]);
  const users = useClientStore('users', (state) => state.users);

  useEffect(() => void client.members.loadRole(guildId, roleId).catch(() => {}), [guildId, roleId]);

  useEffect(() => findMembers(guildId, query), [guildId, query]);

  return useMemo(
    () =>
      Object.values(members ?? {})
        .flatMap((member): RoleMember[] => {
          const user = users[member.user_id];

          return user ? [{ user, name: getDisplayName(user, member), hasRole: member.roles.includes(roleId) }] : [];
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    [members, users, roleId],
  );
};

const isFuzzyMatch = (query: string, text: string) => {
  let index = 0;

  for (const letter of text.toLowerCase()) {
    if (letter === query[index]) {
      index += 1;
    }
  }

  return index >= query.length;
};

/** By name or id. Letters can be left out. */
export const matchesMember = ({ user, name }: RoleMember, query: string) => {
  return user.id === query || isFuzzyMatch(query, name) || isFuzzyMatch(query, getUserTag(user));
};
