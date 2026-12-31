import type { DesktopBridge } from '@discord-react/core';

declare global {
  interface Window {
    /** Electron only. */
    desktop?: DesktopBridge;
  }
}
