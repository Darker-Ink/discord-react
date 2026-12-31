import { useMemo } from 'react';
import type { Person } from '@/shared/lib/names';
import { useClientStore } from './useClientStore';

/** The members of a server that are loaded, with their nicknames. */
export const useGuildPeople = (guildId: string): Person[] => {
  const members = useClientStore('members', (state) => state.members[guildId]);
  const users = useClientStore('users', (state) => state.users);

  return useMemo(() => {
    return Object.values(members ?? {}).flatMap(({ user_id: id, nick }): Person[] => {
      return id in users ? [{ ...users[id], nick }] : [];
    });
  }, [members, users]);
};
