import { Menu } from 'electron';
import { focusWindow, getMainWindow } from '@desktop/window';
import { MENU_CHANNELS } from './channels';
import { createMacItems, createOtherItems } from './createMenuItems';

/** The menu of the app, like Discord's. Call this once the app is ready. */
export const setMenu = (checkForUpdates: () => void) => {
  const createItems = process.platform === 'darwin' ? createMacItems : createOtherItems;

  const items = createItems({
    checkForUpdates,

    openPage: (page) => {
      focusWindow();
      getMainWindow()?.webContents.send(MENU_CHANNELS.open, page);
    },
  });

  Menu.setApplicationMenu(Menu.buildFromTemplate(items));
};
