import { client } from '@/shared/lib/client';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { useEffect, useState } from 'react';

/** The application that a group DM is about, and the server that it's for. */
export const useInterview = (channelId: string) => {
  const request = useClientStore('applicants', ({ requests }) => requests[channelId]);
  const guildId = request?.guild_id;
  const ownGuild = useGuild(guildId);
  const requestedGuild = useClientStore('joinRequests', ({ guilds }) => guilds[guildId ?? '']);
  const guild = ownGuild ?? requestedGuild;
  const [settledId, setSettledId] = useState<string | null>(null);

  useEffect(() => {
    if (!client.stores.applicants.getState().requests[channelId]) {
      client.applicants
        .loadInterviewed(channelId)
        .catch(() => undefined)
        .finally(() => setSettledId(channelId));
    }
  }, [channelId]);

  // The one who applied isn't in the server yet.
  useEffect(() => {
    if (guildId && !guild) {
      client.joining.loadRequestedGuilds().catch(() => undefined);
    }
  }, [guildId, guild]);

  return { request, guild, isLoading: !request && settledId !== channelId };
};
