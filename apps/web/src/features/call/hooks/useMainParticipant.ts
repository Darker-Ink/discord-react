import { useEffect, useState } from 'react';
import { getMainParticipant } from '@/features/call/lib/mainParticipant';
import type { TileParticipant } from '@/features/call/lib/types';
import { client } from '@/shared/lib/client';

/** People who talk at once shouldn't change it all the time. In milliseconds. */
const UPDATE_DELAY = 300;

/** Who's shown when there's only room for one. */
export const useMainParticipant = (channelId: string): TileParticipant | undefined => {
  const [participant, setParticipant] = useState(() => getMainParticipant(channelId, undefined));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      timer = undefined;
      setParticipant((previous) => getMainParticipant(channelId, previous?.id));
    };

    const schedule = () => {
      timer ??= setTimeout(update, UPDATE_DELAY);
    };

    const { callParticipants, callVideos, speaking, streams } = client.stores;
    const stops = [callParticipants, callVideos, speaking, streams].map((store) => store.subscribe(schedule));

    update();

    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
    };
  }, [channelId]);

  return participant;
};
