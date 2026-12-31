import { getGuildPermissions } from '@discord-react/core';
import { useMemo } from 'react';
import { useCurrentUser, useGuild, useMember } from './useEntities';

/** Checks what the user can do in a server, before the channels change it. */
export const useGuildPermissions = (guildId: string) => {
  const guild = useGuild(guildId);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, userId);

  return useMemo(() => {
    const permissions = guild ? getGuildPermissions(guild, member, userId) : 0n;

    return {
      can: (permission: bigint) => (permissions & permission) === permission,
      canAny: (...options: bigint[]) => options.some((permission) => (permissions & permission) === permission),
    };
  }, [guild, member, userId]);
};
