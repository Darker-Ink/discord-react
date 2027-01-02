import { DIRECT_MESSAGES, isFavorited, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildSettings } from '@/shared/hooks/useEntities';

/** The DMs and group DMs in the order of the list: pinned ones first. */
export const usePrivateChannels = (): Channel[] => {
  const ids = useClientStore('privateChannels', (state) => state.ids);
  const settings = useGuildSettings(DIRECT_MESSAGES);
  const isPinned = ({ id }: Channel) => isFavorited(id, settings);

  return useClientStore('channels', ({ channels }) => {
    const all = ids.flatMap((id) => channels[id] ?? []);

    return [...all.filter(isPinned), ...all.filter((channel) => !isPinned(channel))];
  });
};
