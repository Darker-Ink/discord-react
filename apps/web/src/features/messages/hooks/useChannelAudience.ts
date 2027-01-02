import { getSortedRoles, Permissions, type Channel, type Guild } from '@discord/core';
import { useMemo } from 'react';
import { findOverwrite } from '@/features/channels/lib/permissions';
import { useClientStore } from '@/shared/hooks/useClientStore';

const has = (permissions: string | undefined, wanted: bigint) => (BigInt(permissions ?? 0) & wanted) !== 0n;

/** Who was let into a private channel: the owner of the server first, then members, and the roles. */
export const useChannelAudience = (channel: Channel, guild: Guild) => {
  const users = useClientStore('users', (state) => state.users);

  return useMemo(() => {
    const canView = (id: string) => has(findOverwrite(channel, id)?.allow, Permissions.ViewChannel);

    const roles = getSortedRoles(guild).filter(({ id, permissions }) => {
      return id !== guild.id && (has(permissions, Permissions.Administrator) || canView(id));
    });

    const memberIds = (channel.permission_overwrites ?? []).map(({ id }) => id).filter((id) => canView(id));
    const members = [...new Set([guild.owner_id, ...memberIds])].flatMap((id) => users[id] ?? []);

    return { roles, members };
  }, [channel, guild, users]);
};
