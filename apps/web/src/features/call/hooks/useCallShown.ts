import { useEffect } from 'react';
import { client } from '@/shared/lib/client';

/** How often the call of each channel is on the screen: the app and a pop-out window can both show it. */
const counts = new Map<string, number>();

/** Tells the client that the user sees a call. */
export const useCallShown = (channelId: string, isShown: boolean) => {
  useEffect(() => {
    if (!isShown) {
      return;
    }

    const change = (by: number) => {
      const count = (counts.get(channelId) ?? 0) + by;

      counts.set(channelId, count);
      client.voice.setCallShown(channelId, count > 0);
    };

    change(1);

    return () => change(-1);
  }, [channelId, isShown]);
};
