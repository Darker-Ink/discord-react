import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';

const toTime = (timestamp: string | null | undefined) => (timestamp ? Date.parse(timestamp) : 0);

export const useHasUnreadPins = (channelId: string) => {
  const lastPin = useChannel(channelId)?.last_pin_timestamp;
  const lastRead = useClientStore('readStates', ({ readStates }) => readStates[channelId]?.lastPinTimestamp);

  return toTime(lastPin) > toTime(lastRead);
};
