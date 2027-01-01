import type { DesktopBadge } from '@discord-react/core';
import { app, nativeImage, type BrowserWindow } from 'electron';

/** Shows what's unread on the app's icon, in the way that each system has for it. */
export const showBadge = (window: BrowserWindow, { count, overlay, description }: DesktopBadge) => {
  switch (process.platform) {
    case 'darwin':
      app.dock?.setBadge(count < 0 ? '•' : count > 0 ? String(count) : '');

      break;

    case 'win32':
      window.setOverlayIcon(overlay ? nativeImage.createFromDataURL(overlay) : null, description);

      break;

    default:
      app.setBadgeCount(Math.max(count, 0));
  }
};
