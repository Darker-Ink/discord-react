import { app } from 'electron';
import { getAssetPath } from '@desktop/assets';

/**
 * For every window, its button in the taskbar and the list of open windows. The installed app on Windows has it in its
 * program, and on Macs windows have none.
 */
export const getWindowIcon = () => {
  if (process.platform === 'linux') {
    return getAssetPath('icons/inkcord.png');
  }

  return process.platform === 'win32' && !app.isPackaged ? getAssetPath('icons/inkcord.ico') : undefined;
};

/** Without an installer, the dock shows the icon of Electron. */
export const setDockIcon = () => {
  if (process.platform === 'darwin' && !app.isPackaged) {
    app.dock?.setIcon(getAssetPath('icons/inkcord-mac.png'));
  }
};
