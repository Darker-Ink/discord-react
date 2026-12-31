import { app, BrowserWindow, shell } from 'electron';
import { join } from 'node:path';
import { APP_URL } from './protocol';

const devUrl = app.isPackaged ? undefined : process.env.DISCORD_REACT_DEV_URL;
const startUrl = new URL(devUrl ?? APP_URL);

// Node gives custom schemes an opaque origin, so the parts are compared instead.
const isAppUrl = (url: string) => {
  const { protocol, host } = new URL(url);

  return protocol === startUrl.protocol && host === startUrl.host;
};

const openInBrowser = (url: string) => {
  if (/^https?:$/.test(new URL(url).protocol)) {
    void shell.openExternal(url);
  }
};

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
    openInBrowser(url);

    return { action: 'deny' };
  });

  window.webContents.on('will-navigate', (event) => {
    if (!isAppUrl(event.url)) {
      event.preventDefault();
    }
  });

  void window.loadURL(startUrl.href);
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
