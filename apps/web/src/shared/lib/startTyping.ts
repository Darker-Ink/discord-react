import { privacy } from '@discord/settings';
import { client } from './client';

/** Tells others that the user is typing, unless they don't want that. Call it for every change of the input. */
export const startTyping = (channelId: string) => {
  if (privacy.get('sendsTyping')) {
    client.channels.startTyping(channelId);
  }
};
