import { compareLastMessages, isListedPrivateChannel, type Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The DMs and group DMs, newest message first. */
export const usePrivateChannels = (): Channel[] => {
  return useClientStore('channels', ({ channels }) => {
    return Object.values(channels).filter(isListedPrivateChannel).sort(compareLastMessages);
  });
};
