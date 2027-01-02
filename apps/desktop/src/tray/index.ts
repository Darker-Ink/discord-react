import type { TrayIcon, TrayState } from '@discord/core';
import { app, nativeImage, Tray } from 'electron';
import { getAssetPath } from '@desktop/assets';
import { listen } from '@desktop/ipc';
import { getSavedSettings, saveSettings } from '@desktop/system/settingsFile';
import { getShownName } from './shownName';
import { TRAY_CHANNELS } from './channels';
import { createMenu, type TrayActions } from './menu';

const isMac = process.platform === 'darwin';

/** Without it, a tray icon is gone once memory is cleaned up. */
let tray: Tray | null = null;

let state: TrayState | null = null;

/** The others have no logo. */
const LOGO_ICONS: TrayIcon[] = ['default', 'unread'];

const loadIcon = (icon: TrayIcon) => {
  const isDiscord = getSavedSettings().hasDiscordBranding && LOGO_ICONS.includes(icon);
  const folder = `tray/${isDiscord ? 'discord/' : ''}${process.platform}`;
  const name = icon === 'default' ? 'tray' : `tray-${icon}`;

  // Macs color the ones with this name themselves.
  return nativeImage.createFromPath(getAssetPath(`${folder}/${name}${isMac ? 'Template' : ''}.png`));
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

/** For when the icons change. The page sends the texts of the menu again. */
export const refreshTray = () => tray?.setImage(loadIcon(state?.icon ?? 'default'));

/** Call this once the app is ready. */
export const serveTray = (actions: TrayActions) => {
  const open = () => {
    tray = new Tray(loadIcon(state?.icon ?? 'default'));
    tray.setToolTip(getShownName());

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
    tray?.setToolTip(getShownName());
    tray?.setContextMenu(createMenu(loadIcon('default'), state, actions));
  });

  if (!isMac) {
    open();
  }
};
