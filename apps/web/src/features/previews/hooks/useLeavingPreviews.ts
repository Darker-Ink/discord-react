import { useEffect } from 'react';
import { client } from '@/shared/lib/client';

/** Looking around in a server ends when the user opens another one. Listening in one goes on. */
export const useLeavingPreviews = (guildId: string | null) => {
  useEffect(() => {
    const { voice } = client.stores.rtcConnections.getState();

    void client.joining.stopLurking([guildId, voice?.guildId].filter((id) => typeof id === 'string'));
  }, [guildId]);
};
