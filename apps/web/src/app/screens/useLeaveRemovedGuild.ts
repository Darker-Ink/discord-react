import { useEffect } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to the friends list when the user isn't in the open server anymore: they left, were removed or it's gone. */
export const useLeaveRemovedGuild = (guildId: string | null) => {
  useEffect(() => {
    return client.subscribe('GUILD_DELETE', ({ id, unavailable }) => {
      if (id === guildId && !unavailable) {
        navigate(getChannelPath(null), { replace: true });
      }
    });
  }, [guildId]);
};
