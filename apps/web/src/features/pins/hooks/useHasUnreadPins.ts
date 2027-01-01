import { useClientStore } from '@/shared/hooks/useClientStore';

const toTime = (timestamp: string | null | undefined) => (timestamp ? Date.parse(timestamp) : 0);

export const useHasUnreadPins = (channelId: string) => {
  return useClientStore('readStates', ({ readStates }) => {
    const { latestPin, lastReadPin } = readStates.get(channelId) ?? {};

    return toTime(latestPin) > toTime(lastReadPin);
  });
};
