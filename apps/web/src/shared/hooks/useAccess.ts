import { useMemo } from 'react';
import { useClientStore } from './useClientStore';
import { useCurrentUser, useGuild, useMember } from './useEntities';

type Id = string | null | undefined;

/** Everything about the user in a server that decides their permissions. A new object when some of it changes. */
export const useAccess = (guildId: Id) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);
  const viewedRoleIds = useClientStore('viewedRoles', ({ roleIds }) => roleIds[guildId ?? '']);

  return useMemo(() => ({ guild, member, viewedRoleIds }), [guild, member, viewedRoleIds]);
};
