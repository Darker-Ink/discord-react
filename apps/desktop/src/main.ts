import { app, BrowserWindow } from 'electron';
import { APP_ID } from './identity';
import { moveOldData } from './moveOldData';
import { limitPermissions } from './permissions';
import { presentAsDiscord } from './network';
import { servePasskeys } from './passkeys';
import { servePlugins } from './plugins';
import { servePower } from './power';
import { registerAppScheme, serveApp } from './protocol';
import { serveShortcuts } from './shortcuts';
import { serveSpotify } from './spotify';
import { serveStreaming } from './streaming';
import { applySystemSettings, serveSystem } from './system';
import { serveScreens } from './screens';
import { serveTokenStore } from './tokenStore';
import { setUserAgent } from './userAgent';
import { prepareModules } from './splash/prepareModules';
import { createWindow, focusWindow, serveWindow, setDockIcon, watchQuit } from './window';

const start = async () => {
  registerAppScheme();
  setUserAgent();
  applySystemSettings();

  // Windows shows notifications and groups windows under this id.
  app.setAppUserModelId(APP_ID);

  watchQuit();
  app.on('second-instance', focusWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  await app.whenReady();

  setDockIcon();
  limitPermissions();
  presentAsDiscord();
  serveTokenStore();
  serveWindow();
  servePower();
  serveShortcuts();
  serveStreaming();
  serveSystem(focusWindow);
  serveScreens();
  servePlugins();
  servePasskeys();
  serveSpotify();
  serveApp();

  const splash = await prepareModules();

  createWindow();
  splash?.close();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
};

moveOldData();

if (app.requestSingleInstanceLock()) {
  void start();
} else {
  app.quit();
}
