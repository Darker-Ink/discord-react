import { desktopWindow } from '@discord/settings';

/** Keeps the window in front of others, if the user wants that. Only the desktop app can. */
export const startKeepingOnTop = () => {
  const appWindow = window.desktop?.window;

  if (!appWindow) {
    return;
  }

  desktopWindow.subscribe('isOnTop', appWindow.setOnTop);
  appWindow.setOnTop(desktopWindow.get('isOnTop'));
};
