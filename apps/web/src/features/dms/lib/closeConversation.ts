import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';

/** Hides a DM, or leaves a group. When it's the one that's open, the friends take its place. */
export const closeConversation = async (channelId: string, options?: { isSilent: boolean }) => {
  const path = getChannelPath(null, channelId);

  await client.channels.close(channelId, options);

  if (location.pathname === path || location.pathname.startsWith(`${path}/`)) {
    navigate(getChannelPath(null));
  }
};
