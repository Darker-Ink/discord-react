import { app, type BrowserWindow } from 'electron';
import { listen } from '@desktop/ipc';
import { getMainWindow } from '@desktop/window';
import { BUILD } from './build';
import { UPDATE_CHANNELS } from './channels';
import { getState, goBack, markProven, serveInstalledPage } from './installed';
import { removeOldVersions } from './removeOldVersions';
import { restartInto } from './restart';
import { checkForUpdate, installUpdate } from './updateInBackground';

export { BUILD } from './build';
export { openRightVersion, serveInstalledPage } from './installed';
export { updateAtStart } from './updateAtStart';

/** In milliseconds. Long enough for slow computers, as a page that works must not be taken for a broken one. */
const LONGEST_LOAD = 60_000;

const CHECK_INTERVAL = 60 * 60 * 1000;

/** The cleanup shouldn't slow the start down. */
const CLEANUP_DELAY = 30_000;

const openLastVersion = (window: BrowserWindow) => {
  if (!goBack()) {
    return;
  }

  const { host = BUILD!.version } = getState().current ?? {};

  if (host === BUILD!.version) {
    serveInstalledPage();
    window.reload();
  } else {
    restartInto(host, true);
    app.quit();
  }
};

/** Goes back to the last version when the new one never shows its page. */
const watchPage = (window: BrowserWindow) => {
  const open = () => openLastVersion(window);
  let timer: ReturnType<typeof setTimeout>;

  const start = () => {
    clearTimeout(timer);

    if (!getState().isProven) {
      timer = setTimeout(open, LONGEST_LOAD);
    }
  };

  window.webContents.on('did-start-loading', start);
  window.webContents.on('render-process-gone', open);
  window.on('closed', () => clearTimeout(timer));

  listen(UPDATE_CHANNELS.ready, () => {
    clearTimeout(timer);
    markProven();
  });
};

/** When the user asks for it. */
export const checkForUpdates = () => {
  const window = getMainWindow();

  if (window) {
    void checkForUpdate(window);
  }
};

/** Keeps the app up to date while it's open. Call this with its window. */
export const serveUpdates = (window: BrowserWindow) => {
  const check = () => void checkForUpdate(window);

  listen(UPDATE_CHANNELS.check, check);
  listen(UPDATE_CHANNELS.install, () => installUpdate(window));

  if (!BUILD) {
    return;
  }

  watchPage(window);
  setInterval(check, CHECK_INTERVAL);
  setTimeout(() => void removeOldVersions(), CLEANUP_DELAY);
};
