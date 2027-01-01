import type { DesktopBadge } from '@discord-react/core';
import { BrowserWindow } from 'electron';
import { listen } from '@desktop/ipc';
import { showBadge } from './badge';
import { WINDOW_CHANNELS } from './channels';
import { focusWindow } from './createWindow';

export { createWindow, focusWindow } from './createWindow';
export { watchQuit } from './delayClose';

/** What the page can do with its window. Call this once the app is ready. */
export const serveWindow = () => {
  listen(WINDOW_CHANNELS.minimize, ({ sender }) => BrowserWindow.fromWebContents(sender)?.minimize());
  listen(WINDOW_CHANNELS.close, ({ sender }) => BrowserWindow.fromWebContents(sender)?.close());

  listen(WINDOW_CHANNELS.maximize, ({ sender }) => {
    const window = BrowserWindow.fromWebContents(sender);

    if (window?.isMaximized()) {
      window.unmaximize();
    } else {
      window?.maximize();
    }
  });

  listen(WINDOW_CHANNELS.focus, focusWindow);

  listen(WINDOW_CHANNELS.flash, ({ sender }) => {
    const window = BrowserWindow.fromWebContents(sender);

    if (process.platform === 'win32' && window && !window.isFocused()) {
      window.flashFrame(true);
      window.once('focus', () => window.flashFrame(false));
    }
  });

  listen(WINDOW_CHANNELS.setBadge, ({ sender }, badge) => {
    const window = BrowserWindow.fromWebContents(sender);

    if (window) {
      showBadge(window, badge as DesktopBadge);
    }
  });
};
