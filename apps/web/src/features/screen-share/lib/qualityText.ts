import { SOURCE_HEIGHT, StreamPreset, type StreamQuality } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** "720p", or "Source". */
export const getHeightText = (height: number) => {
  return height === SOURCE_HEIGHT
    ? intl.string(t.SCREENSHARE_SOURCE)
    : intl.formatToPlainString(t.SCREENSHARE_RESOLUTION_ABBREVIATED, { resolution: height });
};

export const getFrameRateText = (frameRate: number) => {
  return intl.formatToPlainString(t.STREAM_FPS_OPTION, { value: frameRate });
};

export const getPresetName = (preset: number) => {
  switch (preset) {
    case StreamPreset.Video:
      return intl.string(t.GO_LIVE_MODAL_PRESET_GAMING);

    case StreamPreset.Documents:
      return intl.string(t.STREAM_PRESET_SCREENSHARE);

    default:
      return intl.string(t.STREAM_PRESET_CUSTOM);
  }
};

/** What it's good for. The user knows that of what they chose themselves. */
export const getPresetPurpose = (preset: number) => {
  switch (preset) {
    case StreamPreset.Video:
      return intl.string(t.GO_LIVE_MODAL_PRESET_GAMING_DESCRIPTION_NO_SETTINGS);

    case StreamPreset.Documents:
      return intl.string(t.GO_LIVE_MODAL_PRESET_SCREENSHARE_DESCRIPTION_NO_SETTINGS);

    default:
      return null;
  }
};

/** "Smoother video (720p, 30fps)" */
export const getPresetDetails = (preset: number, { height, frameRate }: StreamQuality) => {
  const values = { resolution: getHeightText(height), frameRate };

  switch (preset) {
    case StreamPreset.Video:
      return intl.formatToPlainString(t.GO_LIVE_MODAL_PRESET_GAMING_DESCRIPTION, values);

    case StreamPreset.Documents:
      return intl.formatToPlainString(t.GO_LIVE_MODAL_PRESET_SCREENSHARE_DESCRIPTION, values);

    default:
      return undefined;
  }
};
