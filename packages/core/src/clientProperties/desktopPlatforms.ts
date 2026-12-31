import type { ClientPlatform } from './types';

/** From Node's names to the ones of the client properties. */
export const DESKTOP_PLATFORMS = {
  win32: 'windows',
  darwin: 'mac',
  linux: 'linux',
} satisfies Record<string, ClientPlatform>;
