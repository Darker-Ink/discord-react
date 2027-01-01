import { Permissions, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useServerChannels } from './useServerChannels';

/** The channels where the user can change webhooks. */
export const useManageableChannels = (guildId: string): Channel[] => {
  const channels = useServerChannels(guildId);

  return useMemo(() => {
    return channels.filter(({ id }) => client.permissions.canInChannel(id, Permissions.ManageWebhooks));
  }, [channels]);
};
