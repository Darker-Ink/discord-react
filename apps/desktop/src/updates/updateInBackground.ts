import type { UpdateState } from '@discord/core';
import { app, type BrowserWindow } from 'electron';
import { runPackages } from '@desktop/downloads/runPackages';
import { BUILD } from './build';
import { UPDATE_CHANNELS } from './channels';
import { findUpdate } from './findUpdate';
import { getState, serveInstalledPage, activate } from './installed';
import { getUpdatePackages } from './packages';
import { removeOldVersions } from './removeOldVersions';
import { restartInto } from './restart';
import type { Version } from './versions';

/** What's downloaded, and waits for the user. */
let next: Version | null = null;

let isChecking = false;

/** Downloads what's new while the app is open. The page shows its button once it's ready. */
export const checkForUpdate = async (window: BrowserWindow) => {
  if (!BUILD || isChecking || next) {
    return;
  }

  const show = (state: UpdateState) => {
    if (!window.isDestroyed()) {
      window.webContents.send(UPDATE_CHANNELS.change, state);
    }
  };

  isChecking = true;

  try {
    const update = await findUpdate(getState());

    if (update) {
      show('downloading');
      await runPackages(await getUpdatePackages(update.manifest, update.version), () => undefined);
      next = update.version;
      show('ready');
    }
  } catch (error) {
    // The next check is soon enough.
    console.error("Can't update", error);
    show('none');
  } finally {
    isChecking = false;
  }
};

/** Frees what older versions take up, unless there's an update meanwhile. Then the next start does it. */
export const cleanUp = async () => {
  if (isChecking || next) {
    return;
  }

  isChecking = true;

  await removeOldVersions().catch((error: unknown) => console.error("Can't clean up", error));

  isChecking = false;
};

/** Opens the new version. Most of the time only the page is new. */
export const installUpdate = (window: BrowserWindow) => {
  if (!next) {
    return;
  }

  const version = next;

  next = null;
  activate(version);

  if (version.host === BUILD!.version) {
    serveInstalledPage();
    window.reload();
  } else {
    restartInto(version.host, false);
    app.quit();
  }
};
