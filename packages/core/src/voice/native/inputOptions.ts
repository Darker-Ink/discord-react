import type { VoiceSettings } from '@core/types';
import type { NativeOptions } from './types';

/** The module's names for them. */
const INPUT_MODES = { 'voice-activity': 1, 'push-to-talk': 2 };
const AUTO_THRESHOLD = { strict: 3, off: -1 };

/** In frames of sound, so the start and end of a word isn't cut off. */
const MARGIN = { before: 5, after: 25 };

/** How sure the module has to be that it's a voice. Louder microphones pick up more of everything else. */
const ACTIVATION = { usual: 0.5, withGain: 0.8 };

/** In decibels, but for `useAGC2` and the like. */
const GAIN_CONTROL = {
  useAGC2: true,
  enableAnalog: false,
  enableDigital: true,
  headroom_db: 5,
  max_gain_db: 50,
  initial_gain_db: 15,
  max_gain_change_db_per_second: 6,
  max_output_noise_level_dbfs: -50,
  fixed_gain_db: 0,
};

/** When the microphone is heard. */
export const getInputOptions = (settings: VoiceSettings): NativeOptions => {
  const { inputMode, threshold, isThresholdAutomatic, releaseDelay, automaticGainControl } = settings;

  return {
    inputMode: INPUT_MODES[inputMode],

    inputModeOptions:
      inputMode === 'push-to-talk'
        ? { pttReleaseDelay: Math.round(releaseDelay) }
        : {
            vadThreshold: threshold,
            vadAutoThreshold: isThresholdAutomatic ? AUTO_THRESHOLD.strict : AUTO_THRESHOLD.off,
            vadUseKrisp: false,
            vadLeading: MARGIN.before,
            vadTrailing: MARGIN.after,
            vadKrispActivationThreshold: automaticGainControl ? ACTIVATION.withGain : ACTIVATION.usual,
          },
  };
};

/** For the sound of a screen, which has no settings. */
export const SCREEN_INPUT_OPTIONS: NativeOptions = {
  inputMode: INPUT_MODES['voice-activity'],

  inputModeOptions: {
    vadThreshold: -60,
    vadAutoThreshold: AUTO_THRESHOLD.strict,
    vadUseKrisp: false,
    vadLeading: 0,
    vadTrailing: MARGIN.after,
    vadKrispActivationThreshold: ACTIVATION.usual,
  },
};

/** How the microphone is cleaned up. Krisp only works in Discord's own app, so its parts are off. */
export const getProcessingOptions = (settings: VoiceSettings): NativeOptions => ({
  echoCancellation: settings.echoCancellation,
  noiseSuppression: settings.noiseSuppression,
  automaticGainControl: settings.automaticGainControl,
  automaticGainControlConfig: {
    enabled: settings.automaticGainControl,
    ...(settings.automaticGainControl ? GAIN_CONTROL : { useAGC2: false }),
  },
  noiseCancellation: false,
  noiseCancellationDuringProcessing: false,
});
