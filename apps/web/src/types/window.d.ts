import type { DesktopBridge } from '@discord/core';

declare global {
  interface Window {
    /** Electron only. */
    desktop?: DesktopBridge;
  }
}
