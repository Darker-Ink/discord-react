import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { START_URL } from './appUrl';
import { APP_URL, BLANK_URLS } from './protocol';

const getMarker = () => join(app.getPath('userData'), 'moved-to-inkcord');

const copyStorage = async ({ webContents }: BrowserWindow) => {
  await webContents.loadURL(BLANK_URLS.old);

  const values = JSON.stringify(await webContents.executeJavaScript('({ ...localStorage })'));

  await webContents.loadURL(BLANK_URLS.current);

  await webContents.executeJavaScript(`
    for (const [key, value] of Object.entries(${values})) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    }
  `);
};

/** The settings are stored under the page's address, so they'd be gone after it changed. Runs once. */
export const moveOldStorage = async () => {
  if (START_URL.href !== APP_URL || existsSync(getMarker())) {
    return;
  }

  const window = new BrowserWindow({ show: false });

  try {
    await copyStorage(window);
    await writeFile(getMarker(), '');
  } catch (error) {
    // The app works without them, and tries again at the next start.
    console.error("Couldn't move the settings", error);
  } finally {
    window.destroy();
  }
};
