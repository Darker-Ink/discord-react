import { PreloadedUserSettings } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import { fromBase64, toBase64 } from '@core/lib';

export * from './ownPresence';
export * from './theme';

/** The settings Discord syncs between a user's devices. */
export type UserSettings = PreloadedUserSettings;

export const decodeUserSettings = (base64: string): UserSettings => {
  return PreloadedUserSettings.fromBinary(fromBase64(base64));
};

export const encodeUserSettings = (settings: UserSettings) => {
  return toBase64(PreloadedUserSettings.toBinary(settings));
};
