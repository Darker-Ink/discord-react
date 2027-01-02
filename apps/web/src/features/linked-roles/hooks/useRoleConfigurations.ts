import type { LinkedRoleConfiguration } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** What a server asks for in its linked roles. Empty until it's loaded. */
export const useRoleConfigurations = (guildId: string) => {
  const [configurations, setConfigurations] = useState<LinkedRoleConfiguration[]>([]);

  useEffect(() => {
    // Without them the roles just have no logos.
    client.roles.getLinkedRoles(guildId).then(setConfigurations, () => undefined);
  }, [guildId]);

  return configurations;
};
