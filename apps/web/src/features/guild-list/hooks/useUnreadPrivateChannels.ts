import { compareLastMessages, isListedPrivateChannel, type Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const MAX_SHOWN = 20;

/** The DMs with unread messages, newest first. */
export const useUnreadPrivateChannels = (): Channel[] => {
  const mentionedIds = useClientStore('readStates', ({ readStates }) => {
    return Object.keys(readStates).filter((id) => readStates[id].mentionCount > 0);
  });

  return useClientStore('channels', ({ channels }) => {
    return mentionedIds
      .flatMap((id) => channels[id] ?? [])
      .filter(isListedPrivateChannel)
      .sort(compareLastMessages)
      .slice(0, MAX_SHOWN);
  });
};
