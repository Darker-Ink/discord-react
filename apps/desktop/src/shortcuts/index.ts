import type { GlobalShortcut } from '@discord/core';
import { app, BrowserWindow, globalShortcut } from 'electron';
import { listen } from '@desktop/ipc';
import { SHORTCUT_CHANNELS } from './channels';

/**
 * Listens for the user's keybinds behind other windows. In front, the page does it itself. That's for computers where
 * Discord's module doesn't work, as Electron takes the keys away from other apps and doesn't say when they're let go.
 */
export const serveShortcuts = () => {
  let shortcuts: GlobalShortcut[] = [];

  const send = (channel: string, payload: unknown) => {
    BrowserWindow.getAllWindows().forEach(({ webContents }) => webContents.send(channel, payload));
  };

  const register = ({ id, accelerator }: GlobalShortcut) => {
    if (!accelerator) {
      return;
    }

    const press = () => send(SHORTCUT_CHANNELS.press, id);

    try {
      globalShortcut.register(accelerator, press);
    } catch (error) {
      // A key that this system doesn't know.
      console.error(`Couldn't register ${accelerator}`, error);
    }
  };

  const update = () => {
    const isFocused = BrowserWindow.getFocusedWindow() !== null;

    send(SHORTCUT_CHANNELS.focus, isFocused);
    globalShortcut.unregisterAll();

    if (!isFocused) {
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
