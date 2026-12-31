import { app, BrowserWindow } from 'electron';
import { registerAppScheme, serveApp } from './protocol';
import { createWindow, focusWindow } from './window';

const start = async () => {
  registerAppScheme();

  app.on('second-instance', focusWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  await app.whenReady();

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
