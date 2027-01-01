import { Permissions, type Guild } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import type { Person } from '@/shared/lib/names';

const POWERS =
  Permissions.KickMembers |
  Permissions.BanMembers |
  Permissions.Administrator |
  Permissions.ManageChannels |
  Permissions.ManageGuild |
  Permissions.ManageMessages |
  Permissions.ManageNicknames |
  Permissions.ManageRoles |
  Permissions.ManageWebhooks |
  Permissions.ManageGuildExpressions |
  Permissions.MoveMembers |
  Permissions.MuteMembers |
  Permissions.DeafenMembers;

/** The known members of a server whose roles let them do something that's in the log. */
export const useModerators = (guild: Guild) => {
  const members = useClientStore('members', (state) => state.members[guild.id]);
  const users = useClientStore('users', (state) => state.users);

  return useMemo(
    () =>
      Object.values(members ?? {}).flatMap(({ user_id: userId, roles }): Person[] => {
        const user = users[userId];

        const isModerator = roles.some((id) => {
          return userId === guild.owner_id || BigInt(guild.roles[id]?.permissions ?? 0) & POWERS;
        });

        return user && isModerator ? [user] : [];
      }),
    [members, users, guild],
  );
};
