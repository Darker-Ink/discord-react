import { encodeUserSettings, type UserSettings } from '@core/userSettings';
import type { ActionContext } from './context';

export const createSettingsActions = ({ rest, dispatcher }: ActionContext) => {
  return {
    /** Saves sections of the synced settings. A section replaces the whole old one. */
    update: async (sections: Partial<UserSettings>) => {
      const proto = encodeUserSettings(sections as UserSettings);

      dispatcher.dispatch('USER_SETTINGS_PROTO_UPDATE', { settings: { type: 1, proto }, partial: true });

      await rest.patch('/users/@me/settings-proto/1', { body: { settings: proto } });
    },
  };
};
