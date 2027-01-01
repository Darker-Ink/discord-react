import { BrowserWindow } from 'electron';
import { join } from 'node:path';
import { isAppUrl, START_URL } from '@desktop/appUrl';
import { openExternalLink } from '@desktop/externalLinks';
import { canHideInTray, isStartingMinimized } from '@desktop/system';
import { delayClose } from './delayClose';

export const createWindow = () => {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 500,
    backgroundColor: '#121214',
    show: false,

    // The page has its own title bar. Macs keep their buttons, which are on top of it.
    ...(process.platform === 'darwin'
      ? { titleBarStyle: 'hidden', trafficLightPosition: { x: 9, y: 9 } }
      : { frame: false }),

    webPreferences: {
      preload: join(import.meta.dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,

      // Messages have to arrive on time behind other windows too.
      backgroundThrottling: false,
    },
  });

  window.once('ready-to-show', () => {
    if (!isStartingMinimized()) {
      window.show();
    } else if (!canHideInTray()) {
      window.minimize();
    }
  });

  delayClose(window);

  window.webContents.setWindowOpenHandler(({ url }) => {
    openExternalLink(url);

    return { action: 'deny' };
  });

  window.webContents.on('will-navigate', (event) => {
    if (!isAppUrl(event.url)) {
      event.preventDefault();
    }
  });

  void window.loadURL(START_URL.href);
};

export const focusWindow = () => {
  const [window] = BrowserWindow.getAllWindows();

  if (!window) {
    return;
  }

  if (window.isMinimized()) {
    window.restore();
  }

  window.show();
  window.focus();
};
