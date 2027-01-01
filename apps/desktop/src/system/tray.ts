import type { TrayLabels } from '@discord/core';
import { app, Menu, nativeImage, Tray } from 'electron';
import { getSavedSettings } from './settingsFile';
import icon from './tray.png?inline';

const SIZE = 32;

/** Without it, a tray icon is gone once memory is cleaned up. */
let tray: Tray | undefined;

let openWindow = () => {};

/** A hidden window has to have a way back. Macs have the dock. */
export const canHideInTray = () => tray !== undefined && getSavedSettings().minimizesToTray;

/** Call this once the app is ready. */
export const showTray = (onOpen: () => void) => {
  if (process.platform === 'darwin') {
    return;
  }

  openWindow = onOpen;
  tray = new Tray(nativeImage.createFromDataURL(icon).resize({ width: SIZE, height: SIZE }));
  tray.setToolTip(app.getName());
  tray.on('click', openWindow);
};

/** The page knows the user's language. */
export const setTrayLabels = ({ open, quit }: TrayLabels) => {
  tray?.setToolTip(open);

  tray?.setContextMenu(
    Menu.buildFromTemplate([
      { label: open, click: openWindow },
      { type: 'separator' },
      { label: quit, click: () => app.quit() },
    ]),
  );
};
