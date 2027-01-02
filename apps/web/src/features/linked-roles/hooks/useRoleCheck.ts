import type { CheckedRequirement } from '@discord/core';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

interface RoleCheck {
  /** Undefined until it's loaded. */
  requirements: CheckedRequirement[][] | undefined;

  /** How many times it was checked. */
  count: number;
}

/** What a linked role asks for, and what of it the user has. It's checked again with each account they connect. */
export const useRoleCheck = (guildId: string, roleId: string) => {
  const connections = useClientStore('account', (state) => state.connections);
  const [appChanges, setAppChanges] = useState(0);

  const [{ requirements, count }, setCheck] = useState<RoleCheck>({ requirements: undefined, count: 0 });

  useEffect(() => client.subscribe('USER_APPLICATION_UPDATE', () => setAppChanges((count) => count + 1)), []);

  useEffect(() => {
    let isCurrent = true;

    client.roles.checkRequirements(guildId, roleId).then(
      (next) => isCurrent && setCheck((last) => ({ requirements: next, count: last.count + 1 })),
      () => undefined,
    );

    return () => {
      isCurrent = false;
    };
  }, [guildId, roleId, connections, appChanges]);

  return {
    requirements,
    count,

    // Each list is enough by itself.
    isMet: requirements?.some((list) => list.every(({ result }) => result)) ?? false,
  };
};
