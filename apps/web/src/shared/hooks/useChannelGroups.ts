import type { Channel, ChannelGroup } from '@discord/core';
import { useMemo } from 'react';
import { getChannelGroups } from '@/shared/lib/channelGroups';
import { useAccess } from './useAccess';
import { useClientStore } from './useClientStore';

/** The channels of a server that the user can see, in order. Threads aren't in it. */
export const useChannelGroups = (guildId: string | null): ChannelGroup[] => {
  const access = useAccess(guildId);

  const channels = useClientStore(
    'channels',
    ({ byGuild }): Record<string, Channel> | undefined => byGuild[guildId ?? ''],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps -- it reads both from the stores.
  return useMemo(() => (guildId && access.guild ? getChannelGroups(guildId) : []), [guildId, access, channels]);
};
