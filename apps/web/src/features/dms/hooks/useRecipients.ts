import { RelationshipType, type Guild } from '@discord/core';
import type { StatusType } from 'discord-mana';
import { useMemo } from 'react';
import type { Recipient } from '@/features/dms/lib/recipients';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** Friends, and everyone else the user shares a server with as far as they're loaded. */
export const useRecipients = () => {
  const ownId = useCurrentUser()?.id;
  const relationships = useClientStore('relationships', (state) => state.relationships);
  const users = useClientStore('users', (state) => state.users);
  const presences = useClientStore('presences', (state) => state.presences);
  const members = useClientStore('members', (state) => state.members);
  const guilds = useClientStore('guilds', (state) => state.guilds);

  const friends = useMemo(() => {
    return Object.values(relationships).flatMap(({ id, type, nickname }): Recipient[] => {
      const isFriend = type === RelationshipType.Friend && id in users;

      return isFriend ? [{ ...users[id], nick: nickname, status: presences[id]?.status as StatusType }] : [];
    });
  }, [relationships, users, presences]);

  const serverMembers = useMemo(() => {
    const mutualGuilds = new Map<string, Guild[]>();

    for (const guild of Object.values(guilds)) {
      for (const id of Object.keys(members[guild.id] ?? {})) {
        mutualGuilds.set(id, [...(mutualGuilds.get(id) ?? []), guild]);
      }
    }

    return [...mutualGuilds].flatMap(([id, shared]): Recipient[] => {
      const user = users[id];
      const type = relationships[id]?.type;
      const isHidden = type === RelationshipType.Friend || type === RelationshipType.Blocked;

      return user && !user.bot && id !== ownId && !isHidden
        ? [{ ...user, status: presences[id]?.status as StatusType, mutualGuilds: shared }]
        : [];
    });
  }, [guilds, members, users, relationships, presences, ownId]);

  return { friends, serverMembers, guildIds: Object.keys(guilds) };
};
