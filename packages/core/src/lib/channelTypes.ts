import {
  ChannelFlags,
  ChannelType,
  FORUM_CHANNEL_TYPES,
  PRIVATE_CHANNEL_TYPES,
  TEXT_CHANNEL_TYPES,
  THREAD_TYPES,
  VOCAL_CHANNEL_TYPES,
} from '@core/constants';
import type { Channel } from '@core/types';

export const isThread = ({ type }: Channel) => THREAD_TYPES.has(type);

export const isPrivateChannel = ({ type }: Channel) => PRIVATE_CHANNEL_TYPES.has(type);

export const isVocal = ({ type }: Channel) => VOCAL_CHANNEL_TYPES.has(type);

export const isTextBased = ({ type }: Channel) => TEXT_CHANNEL_TYPES.has(type);

export const isCategory = ({ type }: Channel) => type === ChannelType.GuildCategory;

/** Forums and media channels. There are only posts in them, which are threads. */
export const isForum = ({ type }: Channel) => FORUM_CHANNEL_TYPES.has(type);

export const hasChannelFlag = ({ flags = 0 }: Channel, flag: ChannelFlags) => (flags & flag) !== 0;

/** The user can't see it, so Discord hides its name. */
export const isHiddenChannel = (channel: Channel) => hasChannelFlag(channel, ChannelFlags.ChannelObfuscated);

export const isActiveThread = (channel: Channel) => isThread(channel) && !channel.thread_metadata?.archived;
