import type { TrayIcon, TrayState } from '@discord/core';
import { app, nativeImage, Tray } from 'electron';
import { getAssetPath } from '@desktop/assets';
import { listen } from '@desktop/ipc';
import { getSavedSettings, saveSettings } from '@desktop/system/settingsFile';
import { TRAY_CHANNELS } from './channels';
import { createMenu, type TrayActions } from './menu';

const isMac = process.platform === 'darwin';

/** Without it, a tray icon is gone once memory is cleaned up. */
let tray: Tray | null = null;

let state: TrayState | null = null;

/** Macs color the ones with this name themselves. */
const loadIcon = (icon: TrayIcon) => {
  const name = icon === 'default' ? 'tray' : `tray-${icon}`;

  return nativeImage.createFromPath(getAssetPath(`tray/${process.platform}/${name}${isMac ? 'Template' : ''}.png`));
};

/** A hidden window has to have a way back. Macs have the dock. */
export const canHideInTray = () => !isMac && tray !== null && getSavedSettings().minimizesToTray;

/** Tells once that the app still runs. Only Windows has these messages. */
export const explainTray = () => {
  if (process.platform === 'win32' && state && !getSavedSettings().knowsTray) {
    saveSettings({ knowsTray: true });
    tray?.displayBalloon({ title: app.getName(), content: state.labels.closeHint });
  }
};

/** Call this once the app is ready. */
export const serveTray = (actions: TrayActions) => {
  const open = () => {
    tray = new Tray(loadIcon(state?.icon ?? 'default'));
    tray.setToolTip(app.getName());

    if (!isMac) {
      tray.on('click', actions.openWindow);
    }
  };

  // The page knows the user's language, and what they do.
  listen(TRAY_CHANNELS.update, (_event, next) => {
    state = next as TrayState;

    if (isMac && !state.call) {
      tray?.destroy();
      tray = null;

      return;
    }

    if (!tray) {
      open();
    }

    tray?.setImage(loadIcon(state.icon));
    tray?.setContextMenu(createMenu(loadIcon('default'), state, actions));
  });

  if (!isMac) {
    open();
  }
};
