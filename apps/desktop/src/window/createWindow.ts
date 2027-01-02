import { BrowserWindow } from 'electron';
import { join } from 'node:path';
import { isAppUrl, START_URL } from '@desktop/appUrl';
import { isStartingMinimized } from '@desktop/system';
import { canHideInTray } from '@desktop/tray';
import { getNativePreferences } from '@desktop/nativeModules/preferences';
import { delayClose } from './delayClose';
import { navigateByHand } from './navigateByHand';
import { servePopouts } from './popouts';
import { recoverPage } from './recoverPage';
import { getSavedWindow, MIN_HEIGHT, MIN_WIDTH } from './savedBounds';
import { getWindowOptions, WEB_PREFERENCES } from './windowOptions';

/** The app's own, and not one that it popped out. */
let mainWindow: BrowserWindow | null = null;

export const createWindow = () => {
  const saved = getSavedWindow();

  const window = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    show: false,
    ...saved?.bounds,
    ...getWindowOptions(),
    trafficLightPosition: { x: 9, y: 9 },
    webPreferences: {
      ...WEB_PREFERENCES,
      preload: join(import.meta.dirname, 'preload.cjs'),
      ...getNativePreferences(),
    },
  });

  mainWindow = window;

  window.once('ready-to-show', () => {
    if (!isStartingMinimized()) {
      if (saved?.isMaximized) {
        window.maximize();
      }

      window.show();
    } else if (!canHideInTray()) {
      window.minimize();
    }
  });

  delayClose(window);
  recoverPage(window);
  navigateByHand(window);

  servePopouts(window);

  window.webContents.on('will-navigate', (event) => {
    if (!isAppUrl(event.url)) {
      event.preventDefault();
    }
  });

  void window.loadURL(START_URL.href);

  return window;
};

export const getMainWindow = () => (mainWindow?.isDestroyed() ? null : mainWindow);

export const focusWindow = () => {
  const window = getMainWindow();

  if (!window) {
    return;
  }

  if (window.isMinimized()) {
    window.restore();
  }

  window.show();
  window.focus();
};
