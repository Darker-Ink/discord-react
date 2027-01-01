import type { ActionContext } from '@core/actions/context';
import { DEFAULT_BITRATE, VideoQuality } from '@core/constants';
import type { VoiceBrowser } from '@core/voice/browser';
import type { MediaEnvironment } from '@core/voice/media/createMediaConnection';
import type { LocalSource } from '@core/voice/media/types';
import { getUserVolume } from '@core/voice/volumes';

interface EnvironmentOptions {
  /** Null for the voice of a channel. */
  streamKey: string | null;

  source: LocalSource;
  getChannelId: () => string;
}

const PERCENT = 100;

/** What a connection needs to know of the user's settings, and where it reports to. */
export const createMediaEnvironment = (
  { dispatcher, stores }: ActionContext,
  browser: VoiceBrowser,
  { streamKey, source, getChannelId }: EnvironmentOptions,
): MediaEnvironment => {
  const kind = streamKey === null ? 'voice' : 'stream';
  const getChannel = () => stores.channels.getState().channels[getChannelId()];
  const getSettings = () => stores.voiceSettings.getState().settings;

  return {
    browser,
    source,
    getAudioBitrate: () => getChannel()?.bitrate ?? DEFAULT_BITRATE,
    isFullQuality: () => getChannel()?.video_quality_mode === VideoQuality.Full,
    getOutputDevice: () => getSettings().outputDeviceId,

    getOutput: (userId) => {
      const { volume, isMuted } = getUserVolume(stores.userSettings.getState().settings, kind, userId);
      const percent = Math.min(Math.max((getSettings().outputVolume * volume) / PERCENT, 0), PERCENT);
      const { selfDeaf, isServerDeafened } = stores.ownVoice.getState();

      return { volume: percent / PERCENT, isMuted: isMuted || selfDeaf || isServerDeafened };
    },

    onSpeaking: (userId, flags) => dispatcher.dispatch('RTC_SPEAKING', { kind, userId, flags }),
    onVideo: (userId, video) => dispatcher.dispatch('RTC_VIDEO', { streamKey, userId, video }),
    onBlocked: () => dispatcher.dispatch('VOICE_SOUND_BLOCKED', { isBlocked: true }),
  };
};
