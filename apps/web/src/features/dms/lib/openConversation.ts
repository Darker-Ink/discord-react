import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to the DM with someone, and makes it when there's none. Returns its id. */
export const openConversation = async (userId: string) => {
  const channelId = await client.privateChannels.open(userId);

  navigate(getChannelPath(null, channelId));

  return channelId;
};
