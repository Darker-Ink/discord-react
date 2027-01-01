import type { GameFriendsState } from '@discord/core';
import { useEffect, useMemo } from 'react';
import type { FriendsTab } from '@/features/friends/lib/friendsTab';
import { comparePeople, getApplicationId, matchesSearch, type Person } from '@/features/friends/lib/people';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

export type PeopleTab = Exclude<FriendsTab, 'add'>;

type PeopleList = keyof GameFriendsState;

const LISTS: Record<PeopleTab, PeopleList[]> = {
  online: ['online'],
  all: ['friends'],
  pending: ['incoming', 'outgoing'],
  suggestions: [],
};

/** Friends and requests from Discord. */
const useFriends = (lists: PeopleList[]): Person[] => {
  const ids = useClientStore('friends', (state) => lists.flatMap((list) => state[list]));
  const users = useClientStore('users', (state) => ids.map((id) => state.users[id]));
  const relationships = useClientStore('relationships', (state) => ids.map((id) => state.relationships[id]));

  return useMemo(
    () => users.flatMap((user, index) => (user ? [{ id: user.id, user, relationship: relationships[index] }] : [])),
    [users, relationships],
  );
};

/** Friends and requests from games. */
const useGameFriends = (lists: PeopleList[]): Person[] => {
  const games = useClientStore('gameFriends', (state) => lists.flatMap((list) => state[list]));
  const users = useClientStore('users', (state) => games.map(({ id }) => state.users[id]));
  const relationships = useClientStore('relationships', (state) => games.map(({ id }) => state.relationships[id]));

  return useMemo(
    () =>
      games.flatMap((game, index) => {
        const user = users[index];

        return user
          ? [{ id: `${user.id}-${game.application_id}`, user, relationship: relationships[index], game }]
          : [];
      }),
    [games, users, relationships],
  );
};

/** Everyone in some lists, in the order they're shown in. */
export const useListedPeople = (lists: PeopleList[]) => {
  const friends = useFriends(lists);
  const gameFriends = useGameFriends(lists);

  return useMemo(() => [...friends, ...gameFriends].sort(comparePeople), [friends, gameFriends]);
};

/** The people of a tab who match the search. */
export const usePeople = (tab: PeopleTab, search: string): Person[] => {
  const listed = useListedPeople(LISTS[tab]);
  const suggestions = useClientStore('friendSuggestions', (state) => state.suggestions);

  const people = useMemo<Person[]>(() => {
    return tab === 'suggestions'
      ? Object.values(suggestions).map(({ suggested_user: user }) => ({ id: user.id, user }))
      : listed;
  }, [tab, suggestions, listed]);

  // Only requests show which game they're from.
  useEffect(() => {
    if (tab === 'pending') {
      void client.applications.ensure(people.flatMap((person) => getApplicationId(person) ?? []));
    }
  }, [tab, people]);

  return useMemo(() => (search ? people.filter((person) => matchesSearch(person, search)) : people), [people, search]);
};
