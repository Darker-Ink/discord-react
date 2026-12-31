import type { Channel } from '@core/types';
import { isPrivateChannel } from './channelTypes';
import { compareSnowflakes } from './snowflake';

/** Message requests and spam have their own lists. */
export const isListedPrivateChannel = (channel: Channel) => {
  return isPrivateChannel(channel) && !channel.is_message_request && !channel.is_spam;
};

/** Newest message first. */
export const compareLastMessages = (a: Channel, b: Channel) => {
  return compareSnowflakes(b.last_message_id ?? b.id, a.last_message_id ?? a.id);
};
