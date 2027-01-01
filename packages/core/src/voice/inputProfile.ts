import type { VoiceInputProfile, VoiceSettings } from '@core/types';

/** What a profile has instead of the user's own settings. */
const PROFILES: Record<VoiceInputProfile, Partial<VoiceSettings>> = {
  custom: {},

  'voice-isolation': {
    isThresholdAutomatic: true,
    echoCancellation: true,
    noiseSuppression: true,
    automaticGainControl: true,
  },

  studio: {
    inputMode: 'voice-activity',
    threshold: -84,
    isThresholdAutomatic: false,
    echoCancellation: false,
    noiseSuppression: false,
    automaticGainControl: false,
  },
};

/** How the microphone is used. The user's own settings come back once they choose "Custom" again. */
export const applyInputProfile = (settings: VoiceSettings): VoiceSettings => ({
  ...settings,
  ...PROFILES[settings.inputProfile],
});
