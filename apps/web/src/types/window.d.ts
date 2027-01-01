import type { DesktopBridge } from '@discord/core';
import type { EarlyConnection, LaunchProperties } from '@discord/core/start';

/** What ran before the app, in `fastConnect.ts`, leaves here for it. */
interface AppStart {
  launch: LaunchProperties;
  connection?: EarlyConnection;
}

declare global {
  interface Window {
    /** Electron only. */
    desktop?: DesktopBridge;

    start?: AppStart;
  }
}
