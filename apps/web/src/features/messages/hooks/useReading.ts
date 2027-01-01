import { useEffect } from 'react';
import { client } from '@/shared/lib/client';

/** Lets the core mark the channel as read while its newest message is in view. */
export const useReading = (channelId: string) => {
  useEffect(() => client.views.open(channelId), [channelId]);
};
