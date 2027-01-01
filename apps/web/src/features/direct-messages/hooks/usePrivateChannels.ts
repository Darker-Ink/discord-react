import type { Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The DMs and group DMs in the order of the list. */
export const usePrivateChannels = (): Channel[] => {
  const ids = useClientStore('privateChannels', (state) => state.ids);

  return useClientStore('channels', ({ channels }) => ids.flatMap((id) => channels[id] ?? []));
};
