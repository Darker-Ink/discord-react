import type { DesktopBadge } from '@discord/core';
import { app, nativeImage, type BrowserWindow } from 'electron';
import { getAssetPath } from '@desktop/assets';

/** There's only space for one digit. */
const MAX_DIGIT = 9;

const getOverlay = (count: number) => {
  if (count === 0) {
    return null;
  }

  const name = count < 0 ? 'unread' : count > MAX_DIGIT ? '9-plus' : count;

  return nativeImage.createFromPath(getAssetPath(`badges/${name}.png`));
};

/** Shows what's unread on the app's icon, in the way that each system has for it. */
export const showBadge = (window: BrowserWindow, { count, description }: DesktopBadge) => {
  switch (process.platform) {
    case 'darwin':
      app.dock?.setBadge(count < 0 ? '•' : count > 0 ? String(count) : '');

      break;

    case 'win32':
      window.setOverlayIcon(getOverlay(count), description);

      break;

    default:
      app.setBadgeCount(Math.max(count, 0));
  }
};
