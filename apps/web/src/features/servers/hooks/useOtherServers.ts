import { getServerId, type Server } from '@discord/core';
import { useStore } from 'zustand';
import { accounts } from '@/shared/lib/accounts';
import { currentServer, currentServerId } from '@/shared/lib/server/currentServer';

/** Where the user can go without an address: Discord, for which it's null, and where their accounts are. */
export const useOtherServers = (): (Server | null)[] => {
  const list = useStore(accounts.store, (state) => state.accounts);
  const servers = new Map<string, Server>();

  list.forEach(({ server }) => {
    const id = server && getServerId(server.endpoints);

    if (id && id !== currentServerId) {
      servers.set(id, server);
    }
  });

  return [...(currentServer ? [null] : []), ...servers.values()];
};
