import { app } from 'electron';
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { APP_ID } from '@desktop/identity';
import { getInstalledProgram } from '@desktop/updates/folders';
import { getSavedSettings } from './settingsFile';

export const START_MINIMIZED_FLAG = '--start-minimized';

/** Electron has nothing for this on Linux. Desktops start what's in this folder. */
const getDesktopEntry = () => join(app.getPath('appData'), 'autostart', `${APP_ID}.desktop`);

const getArguments = () => (getSavedSettings().startsMinimized ? [START_MINIMIZED_FLAG] : []);

const getLoginItem = () => ({ path: getInstalledProgram(), args: getArguments() });

/** It was opened by the system, and not by the user. */
export const isStartingMinimized = () => process.argv.includes(START_MINIMIZED_FLAG);

export const opensOnStartup = () => {
  return process.platform === 'linux'
    ? existsSync(getDesktopEntry())
    : app.getLoginItemSettings(getLoginItem()).openAtLogin;
};

const writeDesktopEntry = async () => {
  const lines = [
    '[Desktop Entry]',
    'Type=Application',
    `Name=${app.getName()}`,
    `Exec="${getInstalledProgram()}"`,
    'Terminal=false',
  ];

  await mkdir(dirname(getDesktopEntry()), { recursive: true });
  await writeFile(getDesktopEntry(), `${lines.join('\n')}\n`);
};

export const setOpensOnStartup = async (isOn: boolean) => {
  if (process.platform !== 'linux') {
    app.setLoginItemSettings({ openAtLogin: isOn, ...getLoginItem() });
  } else if (isOn) {
    await writeDesktopEntry();
  } else {
    await rm(getDesktopEntry(), { force: true });
  }
};
