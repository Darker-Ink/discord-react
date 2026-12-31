import {
  ChannelType,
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
