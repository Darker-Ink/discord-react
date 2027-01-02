import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The servers that the user asked to join and isn't in. */
export const usePendingServers = () => {
  const requests = useClientStore('joinRequests', (state) => state.requests);
  const guilds = useClientStore('guilds', (state) => state.guilds);

  return useMemo(() => Object.keys(requests).filter((guildId) => !(guildId in guilds)), [requests, guilds]);
};
