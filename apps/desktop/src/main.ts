import { app } from 'electron';
import { APP_ID, WINDOWS_ID } from './identity';
import { answerInstaller } from './installer';
import { setMenu } from './menu';
import { moveOldData } from './moveOldData';
import { moveOldStorage } from './moveOldStorage';
import { serveFiles } from './files';
import { serveLinks, watchLinks } from './links';
import { limitPermissions } from './permissions';
import { presentAsDiscord } from './network';
import { servePasskeys } from './passkeys';
import { servePrograms } from './programs';
import { servePlugins } from './plugins';
import { servePower } from './power';
import { registerAppScheme, serveApp } from './protocol';
import { serveShortcuts } from './shortcuts';
import { serveSpotify } from './spotify';
import { serveStreaming } from './streaming';
import { applySystemSettings, serveSystem } from './system';
import { serveScreens } from './screens';
import { serveTokenStore } from './tokenStore';
import { serveText } from './text';
import { setUserAgent } from './userAgent';
import { prepareApp } from './splash/prepareApp';
import { serveTaskbar } from './taskbar';
import { serveTray } from './tray';
import { TRAY_CHANNELS } from './tray/channels';
import { checkForUpdates, openRightVersion, serveUpdates } from './updates';
import { createWindow, focusWindow, getMainWindow, serveWindow, applyDockIcon, watchQuit } from './window';

const start = async () => {
  registerAppScheme();
  setUserAgent();
  applySystemSettings();

  // Windows shows notifications and groups windows under this id.
  app.setAppUserModelId(app.isPackaged ? WINDOWS_ID : APP_ID);

  watchQuit();
  watchLinks();
  app.on('second-instance', focusWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  await app.whenReady();

  applyDockIcon();
  setMenu(checkForUpdates);
  limitPermissions();
  presentAsDiscord();
  serveTokenStore();
  serveWindow();
  servePower();
  serveShortcuts();
  serveStreaming();
  serveSystem();
  serveFiles();
  serveLinks();
  servePrograms();
  serveText();
  serveTaskbar();

  serveTray({
    openWindow: focusWindow,
    checkForUpdates,
    ask: (action) => getMainWindow()?.webContents.send(TRAY_CHANNELS.action, action),
  });

  serveScreens();
  servePlugins();
  servePasskeys();
  serveSpotify();
  serveApp();

  const splash = await prepareApp();

  if (!splash) {
    app.quit();

    return;
  }

  await moveOldStorage();

  const window = createWindow();

  serveUpdates(window);
  window.once('ready-to-show', splash.close);

  app.on('activate', focusWindow);
};

moveOldData();

if (answerInstaller() || openRightVersion() || !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  void start();
}
