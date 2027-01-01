import type { MenuPage } from '@discord/core';
import { app, BrowserWindow, type MenuItemConstructorOptions } from 'electron';

export interface MenuActions {
  openPage: (page: MenuPage) => void;
  checkForUpdates: () => void;
}

const LINE: MenuItemConstructorOptions = { type: 'separator' };

const reload = () => BrowserWindow.getFocusedWindow()?.webContents.reloadIgnoringCache();
const toggleDevTools = () => BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools();

const toggleFullScreen = () => {
  const window = BrowserWindow.getFocusedWindow();

  window?.setFullScreen(!window.isFullScreen());
};

/** Macs show it at the top of the screen. */
export const createMacItems = ({ openPage, checkForUpdates }: MenuActions): MenuItemConstructorOptions[] => [
  {
    role: 'appMenu',
    submenu: [
      { role: 'about' },
      { label: 'Check for Updates...', click: checkForUpdates },
      { label: 'Acknowledgements', click: () => openPage('acknowledgements') },
      LINE,
      { label: 'Preferences', click: () => openPage('settings'), accelerator: 'Command+,' },
      LINE,
      { role: 'services' },
      LINE,
      { role: 'hide' },
      { role: 'hideOthers' },
      { role: 'unhide' },
      LINE,
      { role: 'quit' },
    ],
  },
  {
    role: 'editMenu',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      LINE,
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'selectAll' },
    ],
  },
  {
    role: 'viewMenu',
    submenu: [
      { label: 'Reload', click: reload, accelerator: 'Command+R' },
      LINE,
      { label: 'Developer', submenu: [{ role: 'toggleDevTools' }] },
    ],
  },
  { role: 'windowMenu', submenu: [{ role: 'minimize' }, { role: 'close' }] },
  { role: 'help', submenu: [{ label: 'Discord Help', click: () => openPage('help') }] },
];

/** The window has no place for it, but the keys work. */
export const createOtherItems = ({ openPage, checkForUpdates }: MenuActions): MenuItemConstructorOptions[] => {
  const isLinux = process.platform === 'linux';

  return [
    {
      label: 'File',
      submenu: [
        { label: 'Options', click: () => openPage('settings'), accelerator: 'Control+,' },
        LINE,
        { label: 'Exit', click: () => app.quit(), accelerator: isLinux ? 'Control+Q' : 'Alt+F4' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { label: 'Reload', click: reload, accelerator: 'Control+R' },
        {
          label: 'Toggle Full Screen',
          click: toggleFullScreen,
          accelerator: isLinux ? 'Control+Shift+F' : 'F11',
        },
        { label: 'Toggle Developer Tools', click: toggleDevTools, accelerator: 'Control+Shift+I' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Check for Updates', click: checkForUpdates },
        LINE,
        { label: 'Discord Help', click: () => openPage('help') },
      ],
    },
  ];
};
