import { TYPING_DURATION } from '@discord-react/core';
import { useClientStore } from './useClientStore';
import { useCurrentUser } from './useEntities';
import { useNow } from './useNow';

/** Whether someone else is typing in the channel. */
export const useIsTyping = (channelId: string) => {
  const ownId = useCurrentUser()?.id;

  const end = useClientStore('typing', ({ typing }) => {
    const starts = Object.entries(typing[channelId] ?? {}).flatMap(([id, start]) => (id === ownId ? [] : start));

    return Math.max(0, ...starts) + TYPING_DURATION;
  });

  return useNow(end) < end;
};

export const useIsUserTyping = (channelId: string, userId: string) => {
  const start = useClientStore('typing', ({ typing }) => typing[channelId]?.[userId] ?? 0);
  const end = start + TYPING_DURATION;

  return useNow(end) < end;
};
