import type { Platform } from 'discord-mana';

const PLATFORMS: Record<'darwin' | 'win32' | 'linux', Platform> = { darwin: 'osx', win32: 'win', linux: 'linux' };

/** Styles leave room for the system's window buttons with it. */
export const PLATFORM = window.desktop ? PLATFORMS[window.desktop.platform] : 'web';
