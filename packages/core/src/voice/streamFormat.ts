import { ChannelType } from 'discord-api-types/v10';
import { SOURCE_HEIGHT, StreamPreset } from '@core/constants';
import { hasNitroFeature } from '@core/lib';
import type { Guild, StreamQuality, StreamSettings, User } from '@core/types';
import type { VideoFormat } from './media/types';

/** Boosts of a server that let everyone in it share in more. */
const BOOST_LEVELS = { smooth: 1, large: 2 };

/** More than this needs Nitro or boosts. */
const FREE = { height: 720, frameRate: 30 };

/** Text needs few pictures, but all of the lines. Without Nitro it's even fewer. */
const DOCUMENT_QUALITIES: StreamQuality[] = [
  { height: SOURCE_HEIGHT, frameRate: 15 },
  { height: SOURCE_HEIGHT, frameRate: 5 },
];

/** From best to worst. */
const VIDEO_QUALITIES: StreamQuality[] = [
  { height: 1440, frameRate: 60 },
  { height: 1080, frameRate: 60 },
  { height: 720, frameRate: 60 },
  { height: 720, frameRate: 30 },
];

/** Nothing is larger than this. */
const LARGEST_HEIGHT = 2160;

const RATIO = 16 / 9;

/** Who shares, and the server they share in. */
export interface Streamer {
  user: User | null;
  guild: Guild | undefined;
}

/** Whether someone can share in this, with their Nitro or the boosts of the server. */
export const canStreamIn = ({ height, frameRate }: StreamQuality, preset: number, { user, guild }: Streamer) => {
  const level = guild?.premium_tier ?? 0;

  if (height === SOURCE_HEIGHT) {
    return hasNitroFeature(user, 'sourceStreams') || (preset === StreamPreset.Documents && frameRate <= 5);
  }

  if (height <= FREE.height && frameRate <= FREE.frameRate) {
    return true;
  }

  return (
    hasNitroFeature(user, 'largeStreams') || level >= (height > FREE.height ? BOOST_LEVELS.large : BOOST_LEVELS.smooth)
  );
};

/** What the settings come down to for someone. */
export const getStreamQuality = (settings: StreamSettings, streamer: Streamer): StreamQuality => {
  const { preset, height, frameRate } = settings;
  const canUse = (quality: StreamQuality) => canStreamIn(quality, preset, streamer);

  switch (preset) {
    case StreamPreset.Documents:
      return DOCUMENT_QUALITIES.find(canUse) ?? FREE;

    case StreamPreset.Video:
      return VIDEO_QUALITIES.find(canUse) ?? FREE;

    default:
      // Their Nitro may have ended since they chose it.
      return canUse({ height, frameRate }) ? { height, frameRate } : FREE;
  }
};

export const toVideoFormat = ({ height, frameRate }: StreamQuality): VideoFormat => {
  const isSource = height === SOURCE_HEIGHT;
  const lines = isSource ? LARGEST_HEIGHT : height;

  return { width: Math.round(lines * RATIO), height: lines, frameRate, isSource };
};

/** What Discord shares a screen in from a browser. Only its app lets the user choose. */
export const getBrowserStreamQuality = (streamer: Streamer): StreamQuality => {
  const large = { height: 1080, frameRate: FREE.frameRate };

  return canStreamIn(large, StreamPreset.Custom, streamer) ? large : FREE;
};

/** The channels where a stream starts by itself when the user joins: calls with one person, and stages. */
export const isAutoWatched = (type: ChannelType | undefined) => {
  return type === ChannelType.DM || type === ChannelType.GuildStageVoice;
};
