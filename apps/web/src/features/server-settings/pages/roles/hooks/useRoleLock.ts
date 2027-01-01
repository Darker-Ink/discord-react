import { getHighestRole, type Guild, type Role } from '@discord/core';
import type { RoleLockReason } from 'discord-mana';
import { useCallback } from 'react';
import { useAccess } from '@/shared/hooks/useAccess';
import { client } from '@/shared/lib/client';

/** Says why the user can't change a role. Null when they can. */
export const useRoleLock = (guild: Guild) => {
  const access = useAccess(guild.id);

  return useCallback(
    (role: Role): RoleLockReason | null => {
      if (client.permissions.canManageRole(guild.id, role)) {
        return null;
      }

      return getHighestRole(guild, access.member)?.id === role.id ? 'highest-role' : 'higher-role';
    },
    [guild, access],
  );
};
