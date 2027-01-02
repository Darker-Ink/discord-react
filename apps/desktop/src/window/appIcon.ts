import { app, BrowserWindow } from 'electron';
import { getAssetPath } from '@desktop/assets';
import { getSavedSettings } from '@desktop/system/settingsFile';

const getIconPath = (end: string) =>
  getAssetPath(`icons/${getSavedSettings().hasDiscordBranding ? 'discord' : 'inkcord'}${end}`);

/** For every window, its button in the taskbar and the list of open windows. On Macs, windows have none. */
export const getWindowIcon = () => {
  switch (process.platform) {
    case 'darwin':
      return undefined;

    case 'win32':
      return getIconPath('.ico');

    default:
      return getIconPath('.png');
  }
};

const setDockIcon = () => {
  if (process.platform === 'darwin') {
    app.dock?.setIcon(getIconPath('-mac.png'));
  }
};

/** The installed app already has its own icon in the dock. Without an installer, it's the one of Electron. */
export const applyDockIcon = () => {
  if (!app.isPackaged || getSavedSettings().hasDiscordBranding) {
    setDockIcon();
  }
};

/** For what's already open. */
export const refreshIcons = () => {
  const icon = getWindowIcon();

  if (icon) {
    BrowserWindow.getAllWindows().forEach((window) => window.setIcon(icon));
  }

  setDockIcon();
};
