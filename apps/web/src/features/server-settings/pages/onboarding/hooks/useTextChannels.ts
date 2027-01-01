import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { isVocal } from '@/shared/lib/channels';

/** Every channel that the user sees, in order, without categories and voice channels. */
export const useTextChannels = (guildId: string) => {
  const groups = useChannelGroups(guildId);

  return useMemo(() => {
    return groups.flatMap(({ channels }) => channels).filter(({ type }) => !isVocal(type));
  }, [groups]);
};
