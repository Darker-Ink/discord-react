import { isVocal, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';

/** The channels that the user can see, without categories. Voice channels are at the end. */
export const useServerChannels = (guildId: string): Channel[] => {
  const groups = useChannelGroups(guildId);

  return useMemo(() => {
    const channels = groups.flatMap((group) => group.channels);

    return [...channels.filter((channel) => !isVocal(channel)), ...channels.filter(isVocal)];
  }, [groups]);
};
