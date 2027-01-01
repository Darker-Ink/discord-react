import { app, BrowserWindow } from 'electron';
import { listen } from '@desktop/ipc';
import { STREAMING_CHANNELS } from './channels';
import { getRunningPrograms } from './runningPrograms';

const INTERVAL = 10_000;

/** OBS, XSplit, Bebo, Streamlabs and Twitch Studio. */
const STREAMING_APPS: Record<string, RegExp> = {
  win32:
    /^(obs|obs32|obs64|xsplit\.gamecaster|xsplit\.core|gamecaster|bebo|streamlabs obs|streamlabs desktop|twitchstudio)\.exe$/i,
  darwin: /\/(obs|streamlabs obs|streamlabs desktop|twitch studio)\.app\//i,
  linux: /^obs$/,
};

/** Lets the page hide from recordings, and tells it when the user may be streaming. Call this once the app is ready. */
export const serveStreaming = () => {
  let timer: NodeJS.Timeout | undefined;
  let isStreaming = false;
  let isProtected = false;

  const look = async () => {
    const programs = await getRunningPrograms();
    const isFound = programs.some((program) => STREAMING_APPS[process.platform]?.test(program));

    if (timer && isFound !== isStreaming) {
      isStreaming = isFound;

      BrowserWindow.getAllWindows().forEach(({ webContents }) => {
        webContents.send(STREAMING_CHANNELS.change, isStreaming);
      });
    }
  };

  listen(STREAMING_CHANNELS.watch, (_event, isWatching) => {
    clearInterval(timer);
    timer = undefined;
    isStreaming = false;

    if (isWatching) {
      timer = setInterval(() => void look(), INTERVAL);
      void look();
    }
  });

  listen(STREAMING_CHANNELS.hideWindow, (_event, isHidden) => {
    isProtected = isHidden === true;
    BrowserWindow.getAllWindows().forEach((window) => window.setContentProtection(isProtected));
  });

  // The ones that the page pops out later too.
  app.on('browser-window-created', (_event, window) => window.setContentProtection(isProtected));
};
