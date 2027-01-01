import type { VideoLayer } from '@core/types';
import type { VideoFormat } from '@core/voice/media/types';
import type { SendQuality } from '@core/voice/media/videoQuality';
import type { NativeOptions, NativeStream } from './types';

/** In bits per second. A connection never gets less than this. */
const MIN_BITRATES = { camera: 150_000, screen: 500_000 };

/** What a screen starts with, until the connection shows that there's room for more. */
const SCREEN_TARGET = 600_000;

/** As large as the screen is. The module calls that 0. */
const getSize = ({ width, height, isSource }: VideoFormat) => (isSource ? { width: 0, height: 0 } : { width, height });

const getResolution = (format: VideoFormat) => ({ type: format.isSource ? 'source' : 'fixed', ...getSize(format) });

interface VideoQuality {
  format: VideoFormat;
  quality: SendQuality;
  isScreen: boolean;
}

/** Changes how good a video is sent. */
export const applyQuality = (stream: NativeStream, { format, quality, isScreen }: VideoQuality): NativeStream => {
  const { width, height } = getSize(format);
  const scale = quality.scaleResolutionDownBy;

  return {
    ...stream,
    maxBitrate: quality.maxBitrate,
    minBitrate: isScreen ? MIN_BITRATES.screen : MIN_BITRATES.camera,
    targetBitrate: isScreen ? SCREEN_TARGET : 0,
    maxFrameRate: quality.maxFramerate,
    maxPixelCount: Math.round((width / scale) * (height / scale)),
    maxResolution: getResolution(format),
  };
};

/** The same for the whole connection. */
export const getVideoOptions = (stream: NativeStream, { format, isScreen }: VideoQuality): NativeOptions => {
  const { width, height } = getSize(format);
  const { maxBitrate = 0, minBitrate, targetBitrate = 0, maxFrameRate, maxPixelCount } = stream;

  return {
    encodingVideoWidth: width,
    encodingVideoHeight: height,
    encodingVideoFrameRate: format.frameRate,
    captureVideoFrameRate: format.frameRate,
    remoteSinkWantsMaxFramerate: maxFrameRate,
    remoteSinkWantsPixelCount: maxPixelCount,
    encodingVideoBitRate: isScreen ? Math.min(targetBitrate, maxBitrate) : maxBitrate,
    encodingVideoMinBitRate: minBitrate,
    encodingVideoMaxBitRate: maxBitrate,
  };
};

export const toNativeStream = ({ type = 'video', rid = '', quality, ssrc = 0, rtx_ssrc: rtxSsrc }: VideoLayer) => {
  return { type, rid, quality, ssrc, rtxSsrc, active: false } satisfies NativeStream;
};

/** The way the voice server knows it. */
export const toLayer = (stream: NativeStream): VideoLayer => ({
  type: stream.type,
  rid: stream.rid,
  ssrc: stream.ssrc,
  rtx_ssrc: stream.rtxSsrc,
  quality: stream.quality,
  active: stream.active,
  max_bitrate: stream.maxBitrate,
  max_framerate: stream.maxFrameRate,
  max_resolution: stream.maxResolution,
});
