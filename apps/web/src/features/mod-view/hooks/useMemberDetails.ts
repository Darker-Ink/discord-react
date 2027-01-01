import { useCallback, useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** Loads what the client may not know of someone yet: their profile, whether they're in the server, and how they came. */
export const useMemberDetails = (guildId: string, userId: string) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const load = useCallback(async () => {
    await Promise.allSettled([
      client.members.request(guildId, [userId]),
      client.memberSearch.loadOrigins(guildId, [userId]),
      client.users.loadProfile(userId, guildId),
    ]);
  }, [guildId, userId]);

  useEffect(() => {
    let isCurrent = true;

    void load().then(() => isCurrent && setIsLoaded(true));

    return () => {
      isCurrent = false;
    };
  }, [load]);

  return { isLoaded, load };
};
