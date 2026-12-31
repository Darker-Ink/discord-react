import { PreloadedUserSettings_TextAndImagesSettings as TextAndImages } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import { Opcode } from '@core/constants';
import type { Status } from '@core/types';
import {
  encodeUserSettings,
  getOwnPresence,
  withAccountTheme,
  type AccountTheme,
  type UserSettings,
} from '@core/userSettings';
import type { ActionContext } from './context';

export const createSettingsActions = ({ rest, gateway, dispatcher, stores }: ActionContext) => {
  const applyLocally = (proto: string) => {
    dispatcher.dispatch('USER_SETTINGS_PROTO_UPDATE', { settings: { type: 1, proto }, partial: true });
  };

  /** Saves sections of the synced settings. A section replaces the whole old one. */
  const update = async (sections: Partial<UserSettings>) => {
    const saved = stores.userSettings.getState().settings;
    const names = Object.keys(sections) as (keyof UserSettings)[];
    const previous = Object.fromEntries(names.map((name) => [name, saved?.[name]]));
    const proto = encodeUserSettings(sections as UserSettings);

    applyLocally(proto);

    try {
      await rest.patch('/users/@me/settings-proto/1', { body: { settings: proto } });
    } catch {
      applyLocally(encodeUserSettings(previous as unknown as UserSettings));
    }
  };

  let sentPresence = '';

  /** Every session tells the gateway its own presence, also when the status was changed somewhere else. */
  const sendPresence = () => {
    const presence = getOwnPresence(stores.userSettings.getState().settings);
    const serialized = JSON.stringify(presence);

    if (serialized !== sentPresence) {
      sentPresence = serialized;
      gateway.send(Opcode.PresenceUpdate, { ...presence, since: 0, afk: false });
    }
  };

  // The gateway starts with the saved status.
  dispatcher.subscribe('READY', ({ userSettings }) => {
    sentPresence = JSON.stringify(getOwnPresence(userSettings));
  });

  dispatcher.subscribe('USER_SETTINGS_PROTO_UPDATE', sendPresence);

  /** Without a duration, in milliseconds, it stays until it's changed. */
  const setStatus = (status: Exclude<Status, 'offline' | 'unknown'>, duration?: number) => {
    const saved = stores.userSettings.getState().settings?.status;
    const now = Date.now();

    return update({
      status: {
        ...saved,
        status: { value: status },
        statusExpiresAtMs: duration === undefined ? 0n : BigInt(now + duration),
        statusCreatedAtMs: { value: BigInt(now) },
      },
    });
  };

  let expiry: ReturnType<typeof setTimeout> | undefined;

  /** Nothing else puts it back when its time is over. */
  const watchStatusExpiry = () => {
    const expiresAt = Number(stores.userSettings.getState().settings?.status?.statusExpiresAtMs ?? 0n);

    clearTimeout(expiry);

    if (expiresAt > 0) {
      expiry = setTimeout(() => void setStatus('online'), Math.max(expiresAt - Date.now(), 0));
    }
  };

  dispatcher.subscribe('READY', watchStatusExpiry);
  dispatcher.subscribe('USER_SETTINGS_PROTO_UPDATE', watchStatusExpiry);

  return {
    update,

    setTheme: (theme: AccountTheme) => {
      return update({ appearance: withAccountTheme(stores.userSettings.getState().settings, theme) });
    },

    /** `modifier` is one of the skin tone emojis, or empty for yellow. */
    setSkinTone: (modifier: string) => {
      const saved = stores.userSettings.getState().settings?.textAndImages ?? TextAndImages.create();

      return update({ textAndImages: { ...saved, diversitySurrogate: { value: modifier } } });
    },

    setStatus,
  };
};
