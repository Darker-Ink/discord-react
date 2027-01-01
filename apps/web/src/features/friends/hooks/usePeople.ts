import { useMemo } from 'react';
import type { FriendsTab } from '@/features/friends/lib/friendsTab';
import { matchesSearch, type Person } from '@/features/friends/lib/people';
import { useClientStore } from '@/shared/hooks/useClientStore';

export type PeopleTab = Exclude<FriendsTab, 'add'>;

/** The people of a tab who match the search. */
export const usePeople = (tab: PeopleTab, search: string): Person[] => {
  const ids = useClientStore('friends', ({ online, friends, incoming, outgoing }) => {
    return { online, all: friends, pending: [...incoming, ...outgoing], suggestions: [] }[tab];
  });

  const suggestions = useClientStore('friendSuggestions', (state) => state.suggestions);
  const users = useClientStore('users', (state) => ids.map((id) => state.users[id]));
  const relationships = useClientStore('relationships', (state) => ids.map((id) => state.relationships[id]));

  const people = useMemo<Person[]>(() => {
    if (tab === 'suggestions') {
      return Object.values(suggestions).map(({ suggested_user: user }) => ({ user }));
    }

    return users.flatMap((user, index) => (user ? [{ user, relationship: relationships[index] }] : []));
  }, [tab, suggestions, users, relationships]);

  return useMemo(() => (search ? people.filter((person) => matchesSearch(person, search)) : people), [people, search]);
};
