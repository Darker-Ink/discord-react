import { PreloadedUserSettings } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';

export * from './ownPresence';
export * from './theme';

/** The settings Discord syncs between a user's devices. */
export type UserSettings = PreloadedUserSettings;

export const decodeUserSettings = (base64: string): UserSettings => {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));

  return PreloadedUserSettings.fromBinary(bytes);
};

export const encodeUserSettings = (settings: UserSettings) => {
  return btoa(String.fromCharCode(...PreloadedUserSettings.toBinary(settings)));
};
