import { useIsCallPoppedOut, useIsInPopout } from '@/features/call/lib/callWindows';
import { useIsInCall } from './useIsInCall';

/** Whether the app has to leave the call to its own window, and only says that it's there. */
export const useIsElsewhere = (channelId: string) => {
  const isInCall = useIsInCall(channelId);
  const isPoppedOut = useIsCallPoppedOut();
  const isInPopout = useIsInPopout();

  return isInCall && isPoppedOut && !isInPopout;
};
