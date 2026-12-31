import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useAccess } from './useAccess';

/** Checks what the user can do in a server, before the channels change it. */
export const useGuildPermissions = (guildId: string) => {
  const access = useAccess(guildId);

  return useMemo(() => {
    const permissions = client.permissions.getGuild(guildId);

    return {
      can: (permission: bigint) => (permissions & permission) === permission,
      canAny: (...options: bigint[]) => options.some((permission) => (permissions & permission) === permission),
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps -- the rest is only a reason to look it up again.
  }, [guildId, access]);
};
