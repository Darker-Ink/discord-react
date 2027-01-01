import { SOURCE_HEIGHT, type VideoQualityInfo } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { client } from '@/shared/lib/client';

/** What everyone can share in. More needs Nitro. */
const FREE = { height: 720, frameRate: 30 };

export interface StreamQuality {
  resolution: string;
  frameRate: string;
  needsNitro: boolean;
}

const describe = (height: number | null, frameRate: number): StreamQuality => ({
  resolution:
    height === null
      ? intl.string(t.SCREENSHARE_SOURCE)
      : intl.formatToPlainString(t.SCREENSHARE_RESOLUTION_ABBREVIATED, { resolution: height }),

  frameRate: intl.formatToPlainString(t.SCREENSHARE_FPS_ABBREVIATED, { fps: frameRate }),
  needsNitro: height === null || height > FREE.height || frameRate > FREE.frameRate,
});

/** Null until the one who shares said it. */
export const getStreamQuality = (quality: VideoQualityInfo | null | undefined) => {
  const { resolution, frameRate } = quality ?? {};

  return resolution && frameRate ? describe(resolution.type === 'source' ? null : resolution.height, frameRate) : null;
};

/** The quality of the user's own screen. */
export const getOwnStreamQuality = () => {
  const { height, frameRate } = client.streams.getOwnQuality();

  return describe(height === SOURCE_HEIGHT ? null : height, frameRate);
};
