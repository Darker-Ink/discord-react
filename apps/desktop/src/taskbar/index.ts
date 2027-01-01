import type { TaskbarButton } from '@discord/core';
import { BrowserWindow, nativeImage, nativeTheme, type ThumbarButton, type WebContents } from 'electron';
import { getAssetPath } from '@desktop/assets';
import { listen } from '@desktop/ipc';
import { TASKBAR_CHANNELS } from './channels';

const getIcon = ({ name, isActive }: TaskbarButton) => {
  const theme = nativeTheme.shouldUseDarkColors ? '' : '-light';

  return nativeImage.createFromPath(getAssetPath(`taskbar/${name}${isActive ? '' : '-off'}${theme}.png`));
};

const createButton = (page: WebContents, button: TaskbarButton): ThumbarButton => ({
  icon: getIcon(button),
  tooltip: button.tooltip,
  flags: button.isDisabled ? ['disabled'] : [],
  click: () => page.send(TASKBAR_CHANNELS.click, button.name),
});

/** The buttons of the app in the taskbar. Call this once the app is ready. */
export const serveTaskbar = () => {
  if (process.platform !== 'win32') {
    return;
  }

  let buttons: TaskbarButton[] = [];
  let page: WebContents | undefined;

  const show = () => {
    const window = page && !page.isDestroyed() ? BrowserWindow.fromWebContents(page) : null;

    window?.setThumbarButtons(buttons.map((button) => createButton(page!, button)));
  };

  listen(TASKBAR_CHANNELS.setButtons, ({ sender }, next) => {
    page = sender;
    buttons = next as TaskbarButton[];
    show();
  });

  // The icons have to stand out from the taskbar.
  nativeTheme.on('updated', show);
};
