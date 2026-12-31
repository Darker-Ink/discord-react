import type { DesktopBridge } from '@discord-react/core';

declare global {
  interface Window {
    /** Only there in the desktop app. */
    desktop?: DesktopBridge;
  }
}
