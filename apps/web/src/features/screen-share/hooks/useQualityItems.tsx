import {
  canStreamIn,
  getStreamQuality,
  SOURCE_HEIGHT,
  STREAM_FRAME_RATES,
  STREAM_HEIGHTS,
  StreamPreset,
  type StreamQuality,
} from '@discord/core';
import { LockIcon, MenuRadioItem } from 'discord-mana';
import { getFrameRateText, getHeightText } from '@/features/screen-share/lib/qualityText';
import { client } from '@/shared/lib/client';
import { useStreamer } from './useStreamer';
import { useStreamSettings } from './useStreamSettings';

const LOCK = { type: 'icon', icon: LockIcon } as const;

/** What the user chooses themselves, from `minHeight` lines on. The ones that need Nitro or boosts have a lock. */
export const useQualityItems = (minHeight = 0) => {
  const settings = useStreamSettings();
  const streamer = useStreamer();
  const current = getStreamQuality(settings, streamer);

  const isLocked = (quality: StreamQuality) => !canStreamIn(quality, StreamPreset.Custom, streamer);

  /** A size or frame rate that only works with something lower of the other one isn't locked. */
  const isAlwaysLocked = (change: Partial<StreamQuality>) => {
    return STREAM_FRAME_RATES.every((frameRate) => {
      return STREAM_HEIGHTS.every((height) => isLocked({ height, frameRate, ...change }));
    });
  };

  const choose = (change: Partial<StreamQuality>) => {
    const next = { ...current, ...change };

    client.streams.setSettings({
      preset: StreamPreset.Custom,
      ...(isLocked(next) ? { height: 720, frameRate: 30, ...change } : next),
    });
  };

  return {
    heights: STREAM_HEIGHTS.filter((height) => height === SOURCE_HEIGHT || height >= minHeight).map((height) => {
      const isHeightLocked = isAlwaysLocked({ height });

      return (
        <MenuRadioItem
          key={height}
          id={`stream-height-${height}`}
          group="stream-height"
          label={getHeightText(height)}
          leadingAccessory={isHeightLocked ? LOCK : undefined}
          disabled={isHeightLocked}
          checked={height === current.height}
          action={() => choose({ height })}
        />
      );
    }),

    frameRates: STREAM_FRAME_RATES.map((frameRate) => {
      const isRateLocked = isAlwaysLocked({ frameRate });

      return (
        <MenuRadioItem
          key={frameRate}
          id={`stream-frame-rate-${frameRate}`}
          group="stream-frame-rate"
          label={getFrameRateText(frameRate)}
          leadingAccessory={isRateLocked ? LOCK : undefined}
          disabled={isRateLocked}
          checked={frameRate === current.frameRate}
          action={() => choose({ frameRate })}
        />
      );
    }),
  };
};
