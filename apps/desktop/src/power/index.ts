import type { PowerState } from '@discord/core';
import { BrowserWindow, powerMonitor, powerSaveBlocker } from 'electron';
import { handle, listen } from '@desktop/ipc';
import { POWER_CHANNELS } from './channels';

const SECOND = 1000;

/** Tells the page when the user is away from the computer. Call this once the app is ready. */
export const servePower = () => {
  let state: PowerState = { isAsleep: false, isLocked: false };

  const change = (changes: Partial<PowerState>) => {
    state = { ...state, ...changes };
    BrowserWindow.getAllWindows().forEach(({ webContents }) => webContents.send(POWER_CHANNELS.change, state));
  };

  powerMonitor.on('suspend', () => change({ isAsleep: true }));
  powerMonitor.on('resume', () => change({ isAsleep: false }));
  powerMonitor.on('lock-screen', () => change({ isLocked: true }));
  powerMonitor.on('unlock-screen', () => change({ isLocked: false }));

  let blocker: number | null = null;

  listen(POWER_CHANNELS.keepScreenOn, (_event, isOn) => {
    if (blocker !== null) {
      powerSaveBlocker.stop(blocker);
    }

    blocker = isOn === true ? powerSaveBlocker.start('prevent-display-sleep') : null;
  });

  handle(POWER_CHANNELS.getIdleTime, () => powerMonitor.getSystemIdleTime() * SECOND);
};
