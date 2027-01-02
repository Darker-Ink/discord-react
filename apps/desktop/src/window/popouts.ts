import type { BrowserWindow, HandlerDetails, WindowOpenHandlerResponse } from 'electron';
import { openExternalLink } from '@desktop/externalLinks';
import { getWindowOptions, WEB_PREFERENCES } from './windowOptions';

const EMPTY_PAGE = 'about:blank';

/** The names that the app's own page is about to open. Embeds in it can open windows too, but can't add any. */
const allowed = new Set<string>();

const popouts = new Map<string, BrowserWindow>();

const denyWindow = ({ url }: HandlerDetails): WindowOpenHandlerResponse => {
  openExternalLink(url);

  return { action: 'deny' };
};

const handleOpen = (details: HandlerDetails): WindowOpenHandlerResponse => {
  const { url, frameName } = details;

  if (url !== EMPTY_PAGE || !allowed.delete(frameName)) {
    return denyWindow(details);
  }

  return {
    action: 'allow',
    overrideBrowserWindowOptions: {
      ...getWindowOptions(),

      // It has nothing of its own: the app's page fills it, and talks to the main process for it.
      webPreferences: { ...WEB_PREFERENCES, preload: undefined },
    },
  };
};

const addPopout = (popout: BrowserWindow, name: string) => {
  popouts.set(name, popout);
  popout.on('closed', () => popouts.delete(name));

  popout.webContents.setWindowOpenHandler(denyWindow);
  popout.webContents.on('will-navigate', (event) => event.preventDefault());
};

export const allowPopout = (name: string) => allowed.add(name);

export const getPopout = (name: string) => popouts.get(name);

/** Lets the page open the empty windows that it fills itself, and nothing else. Links go to the browser. */
export const servePopouts = (window: BrowserWindow) => {
  window.webContents.setWindowOpenHandler(handleOpen);
  window.webContents.on('did-create-window', (popout, { frameName }) => addPopout(popout, frameName));

  // Nothing would be in them without the page.
  window.on('closed', () => popouts.forEach((popout) => popout.destroy()));
};
