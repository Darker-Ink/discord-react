import { app, BrowserWindow } from 'electron';
import { APP_ID } from './identity';
import { limitPermissions } from './permissions';
import { registerAppScheme, serveApp } from './protocol';
import { serveTokenStore } from './tokenStore';
import { setUserAgent } from './userAgent';
import { createWindow, focusWindow } from './window';

const start = async () => {
  registerAppScheme();
  setUserAgent();

  // Windows shows notifications and groups windows under this id.
  app.setAppUserModelId(APP_ID);

  app.on('second-instance', focusWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  await app.whenReady();

  limitPermissions();
  serveTokenStore();
  serveApp();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
};

if (app.requestSingleInstanceLock()) {
  void start();
} else {
  app.quit();
}
