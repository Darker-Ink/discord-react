import { decodeUserSettings, type UserSettings } from '@core/userSettings';
import { createEventStore } from './createEventStore';

/** There are other kinds of synced settings, like favorite GIFs. */
const PRELOADED = 1;

export interface UserSettingsState {
  /** Null until they're loaded. */
  settings: UserSettings | null;
}

/** An update only has the sections that changed, but those are complete. */
const mergeSections = (settings: UserSettings | null, update: UserSettings): UserSettings => {
  const changed = Object.entries(update).filter(([, section]) => section !== undefined);

  return { ...settings, ...Object.fromEntries(changed) };
};

export const createUserSettingsStore = createEventStore<UserSettingsState>({
  initialState: { settings: null },
  handlers: {
    READY: (_state, { userSettings }) => ({ settings: userSettings }),

    USER_SETTINGS_PROTO_UPDATE: (state, { settings: { type, proto }, partial }) => {
      if (type !== PRELOADED) {
        return state;
      }

      const update = decodeUserSettings(proto);

      return { settings: partial ? mergeSections(state.settings, update) : update };
    },

    LOGOUT: () => ({ settings: null }),
  },
});
