import type { BrowserWindowConstructorOptions } from 'electron';
import { getWindowIcon } from './appIcon';

/** For every window of the app. */
export const getWindowOptions = () =>
  ({
    backgroundColor: '#121214',
    icon: getWindowIcon(),

    // The page has its own title bar. Macs keep their buttons, which are on top of it.
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hidden' } : { frame: false }),
  }) satisfies BrowserWindowConstructorOptions;

export const WEB_PREFERENCES = {
  contextIsolation: true,
  sandbox: true,
  nodeIntegration: false,

  // Messages have to arrive on time behind other windows too.
  backgroundThrottling: false,
};
