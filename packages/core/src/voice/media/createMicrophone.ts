import type { CaptureError, VoiceSettings } from '@core/types';
import type { VoiceBrowser } from '@core/voice/browser';
import { createCapture } from './createCapture';
import { createVoiceActivity } from './createVoiceActivity';

interface MicrophoneOptions {
  browser: VoiceBrowser;
  getSettings: () => VoiceSettings;
  onTrack: (track: MediaStreamTrack | null) => void;
  onSpeaking: (isSpeaking: boolean) => void;
  onError: (error: CaptureError | null) => void;
}

/** The constraints that a browser needs. A device that's gone isn't asked for, or the browser gives none. */
export const getMicrophoneConstraints = async (browser: VoiceBrowser, settings: VoiceSettings) => {
  const { echoCancellation, noiseSuppression, automaticGainControl: autoGainControl, inputDeviceId } = settings;
  const devices = inputDeviceId === null ? [] : await browser.listDevices();
  const isThere = devices.some(({ id, kind }) => kind === 'input' && id === inputDeviceId);

  return {
    echoCancellation,
    noiseSuppression,
    autoGainControl,
    ...(inputDeviceId !== null && isThere && { deviceId: { exact: inputDeviceId } }),
  } satisfies MediaTrackConstraints;
};

/** The user's voice. It's only sent while they speak or hold their key, and never while they're muted. */
export const createMicrophone = ({ browser, getSettings, onTrack, onSpeaking, onError }: MicrophoneOptions) => {
  let track: MediaStreamTrack | null = null;
  let activity: ReturnType<typeof createVoiceActivity> | null = null;
  let isActive = false;
  let isMuted = false;
  let isHeard = false;
  let isKeyHeld = false;
  let releaseTimer: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    const isVoiceActivity = getSettings().inputMode === 'voice-activity';
    const isOpen = track !== null && !isMuted;

    if (track) {
      track.enabled = isOpen && (isVoiceActivity || isKeyHeld);
    }

    onSpeaking(isOpen && (isVoiceActivity ? isHeard : isKeyHeld));
  };

  const stopActivity = () => {
    activity?.stop();
    activity = null;
    isHeard = false;
  };

  const startActivity = () => {
    stopActivity();

    if (track && getSettings().inputMode === 'voice-activity') {
      activity = createVoiceActivity({
        meter: browser.createMeter(track),
        getThreshold: () => getSettings().threshold,

        onChange: (next) => {
          if (next !== isHeard) {
            isHeard = next;
            update();
          }
        },
      });
    }

    update();
  };

  const capture = createCapture({
    open: async () => browser.openMicrophone(await getMicrophoneConstraints(browser, getSettings())),
    onError,

    onTrack: (next) => {
      track = next;
      startActivity();
      onTrack(next);
    },
  });

  return {
    /** Opens it while the user is in a call. */
    setActive: (next: boolean) => {
      if (next === isActive) {
        return;
      }

      isActive = next;

      if (isActive) {
        void capture.start();
      } else {
        capture.stop();
      }
    },

    /** Another device, or other processing. Also tries again when it didn't work. */
    reopen: () => {
      if (isActive) {
        void capture.start();
      }
    },

    updateMode: startActivity,

    setMuted: (next: boolean) => {
      isMuted = next;
      update();
    },

    /** For push to talk. */
    setKeyHeld: (next: boolean) => {
      clearTimeout(releaseTimer);

      if (next) {
        isKeyHeld = true;
        update();

        return;
      }

      releaseTimer = setTimeout(() => {
        isKeyHeld = false;
        update();
      }, getSettings().releaseDelay);
    },
  };
};

export type Microphone = ReturnType<typeof createMicrophone>;
