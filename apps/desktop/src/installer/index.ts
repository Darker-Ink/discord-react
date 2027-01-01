import { app } from 'electron';
import { spawn } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { unregisterProtocols } from '@desktop/links/protocols';

/**
 * Squirrel, which installs the app on Windows like Discord's, starts it with one of these. The app then only adds or
 * removes its shortcuts.
 */
const EVENTS = {
  '--squirrel-install': '--createShortcut',
  '--squirrel-updated': '--createShortcut',
  '--squirrel-uninstall': '--removeShortcut',
  '--squirrel-obsolete': null,
};

const isEvent = (argument = ''): argument is keyof typeof EVENTS => argument in EVENTS;

/** Returns whether the installer started the app, which closes then. Call this before anything else. */
export const answerInstaller = () => {
  const [, event] = process.argv;

  if (process.platform !== 'win32' || !isEvent(event)) {
    return false;
  }

  const action = EVENTS[event];
  const updater = join(dirname(process.execPath), '..', 'Update.exe');

  if (event === '--squirrel-uninstall') {
    app.setLoginItemSettings({ openAtLogin: false });
    unregisterProtocols();
  }

  if (action) {
    spawn(updater, [action, basename(process.execPath)], { detached: true }).unref();
  }

  return true;
};
