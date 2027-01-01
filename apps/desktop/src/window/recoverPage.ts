import { app, type BrowserWindow } from 'electron';
import { START_URL } from '@desktop/appUrl';

/** In milliseconds. Crashes that are longer ago don't count. */
const MEMORY = 120_000;

/** Twice in this time, and it won't get better. */
const SHORTEST_LIFE = 5000;

/** The page that's open may be what crashes it. */
const MOST_RELOADS = 2;

/** Opens the page again after it crashed. */
export const recoverPage = (window: BrowserWindow) => {
  let crashes: number[] = [];

  window.webContents.on('render-process-gone', (_event, { reason, exitCode }) => {
    const now = performance.now();
    const recent = crashes.filter((time) => now - time < MEMORY);
    const last = recent.at(-1);

    crashes = [...recent, now];
    console.error(`The page crashed: ${reason}, ${exitCode}`);

    if (reason === 'killed' || (last !== undefined && now - last < SHORTEST_LIFE)) {
      app.quit();
    } else if (recent.length >= MOST_RELOADS) {
      void window.loadURL(START_URL.href);
    } else {
      window.webContents.reload();
    }
  });
};
