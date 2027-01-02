import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** A server that the user isn't in, and what became of their application. */
export const usePendingServer = (guildId: string) => {
  const request = useClientStore('joinRequests', ({ requests }) => requests[guildId]);
  const guild = useClientStore('joinRequests', ({ guilds }) => guilds[guildId]);
  const isKnown = guild !== undefined;

  useEffect(() => {
    if (!isKnown) {
      void client.joining.loadRequestedGuilds().catch(() => undefined);
    }
  }, [isKnown]);

  return { guild, request };
};
