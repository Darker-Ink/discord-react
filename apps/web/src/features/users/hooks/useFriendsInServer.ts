import { RelationshipType } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { loadFriendMembers, unansweredFriendsStore } from '@/features/users/lib/friendMembers';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The friends that are in a server too, by their names there. More can follow while it's loading. */
export const useFriendsInServer = (guildId: string) => {
  const relationships = useClientStore('relationships', (state) => state.relationships);
  const members = useClientStore('members', (state) => state.members[guildId]);
  const users = useClientStore('users', (state) => state.users);
  const isLoading = useStore(unansweredFriendsStore, (unanswered) => Boolean(unanswered[guildId]?.length));

  const friendIds = useMemo(() => {
    return Object.values(relationships)
      .filter(({ type }) => type === RelationshipType.Friend)
      .map(({ id }) => id);
  }, [relationships]);

  useEffect(() => loadFriendMembers(guildId, friendIds), [guildId, friendIds]);

  const friends = useMemo(() => {
    const getName = (id: string) => (members?.[id].nick ?? users[id]?.username ?? '').toLocaleLowerCase();

    return friendIds
      .filter((id) => members?.[id] && users[id])
      .toSorted((first, second) => {
        const [name, other] = [getName(first), getName(second)];

        return name === other ? 0 : name < other ? -1 : 1;
      });
  }, [friendIds, members, users]);

  return { friends, isLoading };
};
