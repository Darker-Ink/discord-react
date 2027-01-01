import { TYPING_DURATION } from '@discord/core';
import { typing as typingSettings } from '@discord/settings';
import { useClientStore } from './useClientStore';
import { useCurrentUser } from './useEntities';
import { useNow } from './useNow';

/** Whether `end` is still to come, and the user wants to see who's typing. */
const useIsBefore = (end: number) => {
  const areShown = typingSettings.use('showsOthers');

  return useNow(end) < end && areShown;
};

/** Whether someone else is typing in the channel. */
export const useIsTyping = (channelId: string) => {
  const ownId = useCurrentUser()?.id;

  const end = useClientStore('typing', ({ typing }) => {
    const starts = Object.entries(typing[channelId] ?? {}).flatMap(([id, start]) => (id === ownId ? [] : start));

    return Math.max(0, ...starts) + TYPING_DURATION;
  });

  return useIsBefore(end);
};

export const useIsUserTyping = (channelId: string, userId: string) => {
  const start = useClientStore('typing', ({ typing }) => typing[channelId]?.[userId] ?? 0);
  const end = start + TYPING_DURATION;

  return useIsBefore(end);
};
