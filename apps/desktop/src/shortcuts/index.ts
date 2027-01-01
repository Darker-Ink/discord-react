import type { GlobalShortcut } from '@discord/core';
import { app, BrowserWindow, globalShortcut } from 'electron';
import { listen } from '@desktop/ipc';
import { SHORTCUT_CHANNELS } from './channels';

/** Listens for the user's keybinds behind other windows. In front, the page does it itself. */
export const serveShortcuts = () => {
  let shortcuts: GlobalShortcut[] = [];

  const register = ({ id, accelerator }: GlobalShortcut) => {
    const press = () => {
      BrowserWindow.getAllWindows().forEach(({ webContents }) => webContents.send(SHORTCUT_CHANNELS.press, id));
    };

    try {
      globalShortcut.register(accelerator, press);
    } catch (error) {
      // A key that this system doesn't know.
      console.error(`Couldn't register ${accelerator}`, error);
    }
  };

  const update = () => {
    globalShortcut.unregisterAll();

    if (!BrowserWindow.getFocusedWindow()) {
      shortcuts.forEach(register);
    }
  };

  listen(SHORTCUT_CHANNELS.set, (_event, next) => {
    shortcuts = next as GlobalShortcut[];
    update();
  });

  app.on('browser-window-focus', update);
  app.on('browser-window-blur', update);
  app.on('will-quit', () => globalShortcut.unregisterAll());
};
