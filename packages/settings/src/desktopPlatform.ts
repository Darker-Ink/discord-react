/** Undefined in a browser. The Electron app puts `desktop` on the window. */
export const desktopPlatform = (globalThis as { desktop?: { platform: string } }).desktop?.platform;
