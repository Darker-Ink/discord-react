import type { Channel } from '@core/types';
import { isPrivateChannel } from './channelTypes';

/** Message requests and spam have their own lists. */
export const isListedPrivateChannel = (channel: Channel) => {
  return isPrivateChannel(channel) && !channel.is_message_request && !channel.is_spam;
};
