import { app } from 'electron';
import { listen } from '@desktop/ipc';
import { focusWindow, getMainWindow } from '@desktop/window';
import { LINK_CHANNELS } from './channels';
import { findLink, registerProtocols } from './protocols';

/** The link that the page doesn't know yet. */
let pending: string | undefined;

let isPageReady = false;

const open = (link: string | undefined) => {
  if (!link) {
    return;
  }

  if (isPageReady) {
    getMainWindow()?.webContents.send(LINK_CHANNELS.open, link);
    focusWindow();
  } else {
    pending = link;
  }
};

/** Macs tell about a link before the app is ready, so call this first. */
export const watchLinks = () => {
  open(findLink(process.argv));

  app.on('open-url', (event, link) => {
    event.preventDefault();
    open(findLink([link]));
  });

  app.on('second-instance', (_event, values) => open(findLink(values)));
};

/** Call this once the app is ready. */
export const serveLinks = () => {
  registerProtocols();

  // Also after the page was loaded again.
  listen(LINK_CHANNELS.ready, () => {
    isPageReady = true;
    open(pending);
    pending = undefined;

    // The app starts again with the same arguments after an update.
    process.argv = process.argv.filter((value) => !findLink([value]));
  });
};
