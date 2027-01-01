import type { Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The DMs with unread messages, newest first. */
export const useUnreadPrivateChannels = (): Channel[] => {
  const ids = useClientStore('privateChannels', ({ unreadIds }) => unreadIds);

  return useClientStore('channels', ({ channels }) => ids.flatMap((id) => channels[id] ?? []));
};
