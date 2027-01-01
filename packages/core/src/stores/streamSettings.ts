import { StreamPreset } from '@core/constants';
import type { StreamSettings } from '@core/types';
import { createEventStore } from './createEventStore';

export interface StreamSettingsState {
  settings: StreamSettings;
}

/** How this device shares its screen in the desktop app. It stays when the account changes. */
export const createStreamSettingsStore = createEventStore<StreamSettingsState>({
  initialState: { settings: { preset: StreamPreset.Video, height: 720, frameRate: 30, hasSound: true } },
  handlers: {
    STREAM_SETTINGS_CHANGE: ({ settings }, change) => ({ settings: { ...settings, ...change } }),
  },
});
