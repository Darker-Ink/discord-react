import { getVideoStep } from '@core/voice/connection/videoLadder';
import type { SinkWantsPayload } from '@core/voice/gateway/payloads';
import type { VideoFormat } from './types';

/** How a video is sent. */
export interface SendQuality {
  /** How much smaller than it is. */
  scaleResolutionDownBy: number;

  /** In bits per second. */
  maxBitrate: number;

  maxFramerate: number;
}

/** Cameras aren't used in more than this. */
export const CAMERA_FORMAT: VideoFormat = { width: 1280, height: 720, frameRate: 30, isSource: false };

/** In bits per second. */
const CAMERA_BITRATES = { min: 150_000, max: 2_500_000 };

const SCREEN_BITRATES = { usual: 3_500_000, large: 9_000_000 };

/** A screen of more lines than this needs the larger bitrate. */
const USUAL_HEIGHT = 720;

/** So a small window of someone doesn't make a moving picture too bad for the others. */
const MIN_BITS_PER_PIXEL = 0.02;

/** Nobody looks at people who don't speak as much. */
const QUIET_FRAME_RATES = { small: 12, usual: 20 };

const SMALL_WANT = 20;
const BEST_WANT = 100;

const getWant = (wants: SinkWantsPayload, ssrc: number) => {
  return [wants[ssrc], wants.any].find((want): want is number => typeof want === 'number' && want > 0) ?? BEST_WANT;
};

const getPixelCount = ({ pixelCounts }: SinkWantsPayload, ssrc: number) => {
  return typeof pixelCounts === 'object' ? (pixelCounts[ssrc] ?? 0) : 0;
};

interface CameraOptions {
  /** They didn't speak for a while. */
  isQuiet: boolean;

  /** The channel always wants the best one. */
  isFull: boolean;
}

/** `wants` is what the voice server asked for, which depends on how many people watch, and how large. */
export const getCameraQuality = (
  wants: SinkWantsPayload,
  ssrc: number,
  { isQuiet, isFull }: CameraOptions,
): SendQuality => {
  const want = getWant(wants, ssrc);
  const { width, share } = getVideoStep(want);

  return {
    scaleResolutionDownBy: isFull ? 1 : CAMERA_FORMAT.width / width,
    maxBitrate: Math.max(CAMERA_BITRATES.max * share, CAMERA_BITRATES.min),

    maxFramerate: !isQuiet
      ? CAMERA_FORMAT.frameRate
      : want <= SMALL_WANT
        ? QUIET_FRAME_RATES.small
        : QUIET_FRAME_RATES.usual,
  };
};

/** A screen keeps its size, because text would be hard to read. It gets fewer bits when nobody watches it large. */
export const getScreenQuality = (wants: SinkWantsPayload, ssrc: number, format: VideoFormat): SendQuality => {
  const pixels = format.width * format.height;
  const shown = getPixelCount(wants, ssrc);
  const max = format.height > USUAL_HEIGHT ? SCREEN_BITRATES.large : SCREEN_BITRATES.usual;
  const min = Math.min(MIN_BITS_PER_PIXEL * pixels * format.frameRate, max);

  return {
    scaleResolutionDownBy: 1,
    maxBitrate: shown > 0 && shown < pixels ? Math.max(Math.ceil((max * shown) / pixels), min) : max,
    maxFramerate: format.frameRate,
  };
};
