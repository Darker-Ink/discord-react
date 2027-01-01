import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** In milliseconds. Someone who connects again right away had none. */
const DELAY = 250;

/** Whether the voice server lost someone who's still in the channel. */
export const useHasTrouble = (channelId: string, userId: string) => {
  const [isLost, setLost] = useState(false);

  useEffect(() => {
    const { rtcConnections, ownVoice } = client.stores;
    let wasConnected = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      const { voice } = rtcConnections.getState();

      if (voice?.channelId === channelId && !voice.userIds.includes(userId)) {
        if (wasConnected && ownVoice.getState().userId !== userId) {
          timer ??= setTimeout(() => setLost(true), DELAY);
        }

        return;
      }

      wasConnected = voice?.channelId === channelId;
      clearTimeout(timer);
      timer = undefined;
      setLost(false);
    };

    const unsubscribe = rtcConnections.subscribe(check);

    check();

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [channelId, userId]);

  return isLost;
};
