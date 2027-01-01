import type { CaptureError, VoiceDevice, VoiceSettings } from '@core/types';
import { createEventStore } from './createEventStore';

export interface VoiceSettingsState {
  settings: VoiceSettings;

  /** Empty until the app asks for them, see `voice.loadDevices`. */
  devices: VoiceDevice[];

  /** Why they don't work. Null when they do, or weren't used yet. */
  errors: Record<'microphone' | 'camera', CaptureError | null>;

  /** Whether the microphone was opened since the app started. Until then, browsers may still ask for it. */
  isMicrophoneReady: boolean;

  /** The browser waits for a click before it plays sound. */
  isSoundBlocked: boolean;
}

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  inputProfile: 'custom',
  inputMode: 'voice-activity',
  threshold: -60,
  isThresholdAutomatic: true,
  pushToTalkKeys: [],
  releaseDelay: 20,
  echoCancellation: true,
  noiseSuppression: true,
  automaticGainControl: true,
  inputDeviceId: null,
  outputDeviceId: null,
  cameraDeviceId: null,
  inputVolume: 100,
  outputVolume: 100,
};

/** How this device records and plays. It stays when the account changes. */
export const createVoiceSettingsStore = createEventStore<VoiceSettingsState>({
  initialState: {
    settings: DEFAULT_VOICE_SETTINGS,
    devices: [],
    errors: { microphone: null, camera: null },
    isMicrophoneReady: false,
    isSoundBlocked: false,
  },

  handlers: {
    VOICE_SETTINGS_CHANGE: ({ settings }, change) => ({ settings: { ...settings, ...change } }),
    VOICE_DEVICES_CHANGE: (_state, { devices }) => ({ devices }),

    VOICE_CAPTURE_CHANGE: (state, { kind, error }) => {
      const isMicrophoneReady = kind === 'microphone' ? error === null : state.isMicrophoneReady;

      if (state.errors[kind] === error && state.isMicrophoneReady === isMicrophoneReady) {
        return state;
      }

      return { isMicrophoneReady, errors: { ...state.errors, [kind]: error } };
    },

    VOICE_SOUND_BLOCKED: (_state, { isBlocked }) => ({ isSoundBlocked: isBlocked }),
  },
});
