import type { BrowserWindow } from 'electron';

/** Back and forward with the buttons of a mouse or keyboard on Windows, and with a swipe on Macs. */
export const navigateByHand = (window: BrowserWindow) => {
  const { navigationHistory } = window.webContents;
  const goBack = () => navigationHistory.canGoBack() && navigationHistory.goBack();
  const goForward = () => navigationHistory.canGoForward() && navigationHistory.goForward();

  window.on('app-command', (_event, command) => {
    if (command === 'browser-backward') {
      goBack();
    } else if (command === 'browser-forward') {
      goForward();
    }
  });

  window.on('swipe', (_event, direction) => {
    if (direction === 'left') {
      goBack();
    } else if (direction === 'right') {
      goForward();
    }
  });
};
