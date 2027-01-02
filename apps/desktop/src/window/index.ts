import type { DesktopBadge } from '@discord/core';
import { BrowserWindow, type WebContents } from 'electron';
import { listen } from '@desktop/ipc';
import { saveSettings, getSavedSettings } from '@desktop/system/settingsFile';
import { refreshTray } from '@desktop/tray';
import { refreshIcons } from './appIcon';
import { showBadge } from './badge';
import { WINDOW_CHANNELS } from './channels';
import { focusWindow } from './createWindow';
import { allowPopout, getPopout } from './popouts';

export { applyDockIcon } from './appIcon';
export { createWindow, focusWindow, getMainWindow } from './createWindow';
export { watchQuit } from './delayClose';

/** One that the page popped out, or its own. */
const findWindow = (sender: WebContents, name: unknown) =>
  typeof name === 'string' ? getPopout(name) : BrowserWindow.fromWebContents(sender);

/** What the page can do with its windows. Call this once the app is ready. */
export const serveWindow = () => {
  listen(WINDOW_CHANNELS.minimize, ({ sender }, name) => findWindow(sender, name)?.minimize());
  listen(WINDOW_CHANNELS.close, ({ sender }, name) => findWindow(sender, name)?.close());

  listen(WINDOW_CHANNELS.maximize, ({ sender }, name) => {
    const window = findWindow(sender, name);

    if (window?.isMaximized()) {
      window.unmaximize();
    } else {
      window?.maximize();
    }
  });

  listen(WINDOW_CHANNELS.focus, (_event, name) => {
    if (typeof name === 'string') {
      getPopout(name)?.show();
    } else {
      focusWindow();
    }
  });

  listen(WINDOW_CHANNELS.allowPopout, (event, name) => {
    allowPopout(String(name));
    event.returnValue = null;
  });

  listen(WINDOW_CHANNELS.setOnTop, ({ sender }, payload) => {
    const { name, isOnTop } = payload as { name?: string; isOnTop: boolean };

    findWindow(sender, name)?.setAlwaysOnTop(isOnTop === true);
  });

  listen(WINDOW_CHANNELS.flash, ({ sender }) => {
    const window = BrowserWindow.fromWebContents(sender);

    if (process.platform === 'win32' && window && !window.isFocused()) {
      window.flashFrame(true);
      window.once('focus', () => window.flashFrame(false));
    }
  });

  listen(WINDOW_CHANNELS.setBranding, (_event, isDiscord) => {
    const hasDiscordBranding = isDiscord === true;

    if (getSavedSettings().hasDiscordBranding !== hasDiscordBranding) {
      saveSettings({ hasDiscordBranding });
      refreshIcons();
      refreshTray();
    }
  });

  listen(WINDOW_CHANNELS.setBadge, ({ sender }, badge) => {
    const window = BrowserWindow.fromWebContents(sender);

    if (window) {
      showBadge(window, badge as DesktopBadge);
    }
  });
};
