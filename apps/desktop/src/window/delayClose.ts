import { app, type BrowserWindow } from 'electron';
import { canHideInTray, explainTray } from '@desktop/tray';
import { WINDOW_CHANNELS } from './channels';
import { saveWindow } from './savedBounds';

/** The page may hang, or be offline. */
const LONGEST_DELAY = 2000;

let isQuitting = false;

/** Lets the page save what isn't saved yet. The window is already gone for the user by then. */
export const delayClose = (window: BrowserWindow) => {
  let isClosing = false;

  const close = () => {
    if (window.isDestroyed()) {
      return;
    }

    window.destroy();

    // Waiting stopped it.
    if (isQuitting) {
      app.quit();
    }
  };

  window.on('close', (event) => {
    saveWindow(window);

    if (window.webContents.isCrashed()) {
      return;
    }

    event.preventDefault();

    // A closed window doesn't end an app there, and it's back at once.
    if (!isQuitting && process.platform === 'darwin') {
      if (window.isFullScreen()) {
        window.setFullScreen(false);
      } else {
        app.hide();
      }

      return;
    }

    if (!isQuitting && canHideInTray()) {
      window.hide();
      explainTray();

      return;
    }

    if (isClosing) {
      return;
    }

    isClosing = true;
    window.hide();
    window.webContents.send(WINDOW_CHANNELS.closing);

    const timer = setTimeout(close, LONGEST_DELAY);

    window.webContents.ipc.once(WINDOW_CHANNELS.readyToClose, () => {
      clearTimeout(timer);
      close();
    });
  });
};

/** Call this before the first window opens. */
export const watchQuit = () => {
  app.on('before-quit', () => {
    isQuitting = true;
  });
};
