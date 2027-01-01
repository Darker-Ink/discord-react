import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { closeInbox } from '@/shared/lib/inbox';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to a message, or only to its channel. With shift, the inbox stays open. */
export const jump = (channelId: string, { shiftKey = false } = {}, messageId?: string) => {
  const guildId = client.stores.channels.getState().channels[channelId]?.guild_id;

  navigate(getChannelPath(guildId, channelId, messageId));

  if (!shiftKey) {
    closeInbox();
  }
};
