import { BrowserWindow } from 'electron';
import { join } from 'node:path';
import { isAppUrl, START_URL } from './appUrl';
import { openExternalLink } from './externalLinks';

export const createWindow = () => {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 940,
    minHeight: 500,
    backgroundColor: '#121214',
    show: false,

    webPreferences: {
      preload: join(import.meta.dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });

  window.once('ready-to-show', () => window.show());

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
