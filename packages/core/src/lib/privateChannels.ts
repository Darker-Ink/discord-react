import { UNLISTED_CHANNEL_FLAG } from '@core/constants';
import type { Channel } from '@core/types';
import { hasChannelFlag, isPrivateChannel } from './channelTypes';

/** Message requests and spam have their own lists. */
export const isListedPrivateChannel = (channel: Channel) => {
  return (
    isPrivateChannel(channel) &&
    !channel.is_message_request &&
    !channel.is_spam &&
    !hasChannelFlag(channel, UNLISTED_CHANNEL_FLAG)
  );
};
