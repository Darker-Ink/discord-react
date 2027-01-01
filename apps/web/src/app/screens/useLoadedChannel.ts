import { useEffect, useRef, useState } from 'react';
import { loadChannel } from '@/shared/lib/loadChannel';

/** Pages of a server have a name in the same place. */
const isId = (channelId: string) => /^\d+$/.test(channelId);

/**
 * Loads the channel in the address when it's one that isn't known yet, like a thread that the user isn't in. Returns
 * whether it's still loading.
 */
export const useLoadedChannel = (channelId: string | null, isKnown: boolean) => {
  const [missingId, setMissingId] = useState<string | null>(null);

  /** One that was open and isn't there anymore was deleted. */
  const openId = useRef<string | null>(null);

  const isWanted = channelId !== null && isId(channelId) && !isKnown && missingId !== channelId;

  useEffect(() => {
    if (isKnown) {
      openId.current = channelId;
    } else if (isWanted && openId.current === channelId) {
      setMissingId(channelId);
    } else if (isWanted) {
      void loadChannel(channelId).then((channel) => {
        if (!channel) {
          setMissingId(channelId);
        }
      });
    }
  }, [channelId, isKnown, isWanted]);

  return isWanted;
};
