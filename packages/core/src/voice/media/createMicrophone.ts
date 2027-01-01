import type { CaptureError, LevelListener, VoiceSettings } from '@core/types';
import type { SoundGain, SoundMeter, VoiceBrowser } from '@core/voice/browser';
import { createCapture } from './createCapture';
import { createVoiceActivity } from './createVoiceActivity';

/** In percent. */
const MAX_VOLUME = 100;

/** In decibels. */
const SILENCE = -100;

/** How often someone who watches the microphone hears from it, in milliseconds. */
const LEVEL_INTERVAL = 50;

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

  /** Only there when the user doesn't want to be as loud as their microphone is. */
  let gain: SoundGain | null = null;

  let isActive = false;
  let isMuted = false;
  let isHeard = false;
  let isKeyHeld = false;
  let isMuteKeyHeld = false;
  let releaseTimer: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    const isVoiceActivity = getSettings().inputMode === 'voice-activity';
    const isOpen = track !== null && !isMuted && !isMuteKeyHeld;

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

  /** Returns the sound that others hear. */
  const applyVolume = () => {
    const volume = getSettings().inputVolume / MAX_VOLUME;

    if (!track || volume === 1) {
      gain?.destroy();
      gain = null;

      return track;
    }

    gain ??= browser.createGain(track);
    gain.setVolume(volume);

    return gain.track;
  };

  const capture = createCapture({
    open: async () => browser.openMicrophone(await getMicrophoneConstraints(browser, getSettings())),
    onError,

    onTrack: (next) => {
      track = next;
      gain?.destroy();
      gain = null;
      startActivity();
      onTrack(applyVolume());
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

    /** Asks for it. Outside of a call it's closed again right away. */
    request: async () => {
      await capture.start();

      if (!isActive) {
        capture.stop();
      }
    },

    updateMode: startActivity,
    updateVolume: () => onTrack(applyVolume()),

    /** Says how loud the microphone is while it's open, in decibels from -100 to 0. */
    watchLevel: (onLevel: LevelListener) => {
      let meter: SoundMeter | null = null;
      let measured: MediaStreamTrack | null = null;

      const timer = setInterval(() => {
        if (measured !== track) {
          measured = track;
          meter?.destroy();
          meter = track && browser.createMeter(track);
        }

        const level = Math.max(meter?.getPeak() ?? SILENCE, SILENCE);

        onLevel(level, level > getSettings().threshold);
      }, LEVEL_INTERVAL);

      return () => {
        clearInterval(timer);
        meter?.destroy();
      };
    },

    setMuted: (next: boolean) => {
      isMuted = next;
      update();
    },

    /** For push to mute. Others don't see it. */
    setMuteKeyHeld: (next: boolean) => {
      isMuteKeyHeld = next;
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
