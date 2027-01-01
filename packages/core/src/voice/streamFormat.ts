import { ChannelType } from 'discord-api-types/v10';
import { hasNitroFeature } from '@core/lib';
import type { Guild, User } from '@core/types';
import type { VideoFormat } from './media/types';

/** From this boost level on, everyone in a server can share in 1080p. */
const LARGE_STREAM_LEVEL = 2;

const FORMATS: Record<'usual' | 'large', VideoFormat> = {
  usual: { width: 1280, height: 720, frameRate: 30, isSource: false },
  large: { width: 1920, height: 1080, frameRate: 30, isSource: false },
};

/** What Discord shares a screen in from a browser. Only its app lets the user choose. */
export const getStreamFormat = (user: User | null, guild: Guild | undefined): VideoFormat => {
  const isLarge = hasNitroFeature(user, 'largeStreams') || (guild?.premium_tier ?? 0) >= LARGE_STREAM_LEVEL;

  return isLarge ? FORMATS.large : FORMATS.usual;
};

/** The channels where a stream starts by itself when the user joins: calls with one person, and stages. */
export const isAutoWatched = (type: ChannelType | undefined) => {
  return type === ChannelType.DM || type === ChannelType.GuildStageVoice;
};
