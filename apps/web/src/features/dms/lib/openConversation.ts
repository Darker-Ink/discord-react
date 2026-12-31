import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to the DM with someone, and makes it when there's none. */
export const openConversation = async (userId: string) => {
  navigate(getChannelPath(null, await client.channels.openDirectMessage(userId)));
};
