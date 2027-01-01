import type { SystemSettings, TrayLabels } from '@discord/core';
import { app, systemPreferences } from 'electron';
import { handle, listen } from '@desktop/ipc';
import { opensOnStartup, START_MINIMIZED_FLAG, setOpensOnStartup } from './autostart';
import { SYSTEM_CHANNELS } from './channels';
import { getSavedSettings, saveSettings } from './settingsFile';
import { setTrayLabels, showTray } from './tray';

export { isStartingMinimized } from './autostart';
export { canHideInTray } from './tray';

const changeSettings = async ({ opensOnStartup: opens, ...changes }: Partial<SystemSettings>) => {
  const hadAcceleration = getSavedSettings().usesHardwareAcceleration;

  if (Object.keys(changes).length > 0) {
    saveSettings(changes);
  }

  if (opens !== undefined) {
    await setOpensOnStartup(opens);
  } else if (changes.startsMinimized !== undefined && opensOnStartup()) {
    await setOpensOnStartup(true);
  }

  // It can only change before the first window opens.
  if (getSavedSettings().usesHardwareAcceleration !== hadAcceleration) {
    app.relaunch({ args: process.argv.slice(1).filter((argument) => argument !== START_MINIMIZED_FLAG) });
    app.quit();
  }
};

/** macOS asks the user the first time. The other systems have nothing to ask. */
const askForAccess = async (kind: 'microphone' | 'camera') => {
  return process.platform !== 'darwin' || systemPreferences.askForMediaAccess(kind);
};

/** Call this before the app is ready. */
export const applySystemSettings = () => {
  if (!getSavedSettings().usesHardwareAcceleration) {
    app.disableHardwareAcceleration();
  }
};

/** What the user can set about the app and their computer. Call this once the app is ready. */
export const serveSystem = (openWindow: () => void) => {
  showTray(openWindow);

  handle(SYSTEM_CHANNELS.askForAccess, (kind) => askForAccess(kind as 'microphone' | 'camera'));

  handle(SYSTEM_CHANNELS.getSettings, (): SystemSettings => ({
    ...getSavedSettings(),
    opensOnStartup: opensOnStartup(),
  }));

  handle(SYSTEM_CHANNELS.changeSettings, (changes) => changeSettings(changes as Partial<SystemSettings>));
  listen(SYSTEM_CHANNELS.setTrayLabels, (_event, labels) => setTrayLabels(labels as TrayLabels));
};
