import { startDesktopUpdates } from './lib/desktopUpdates';
import { startCheckingWebVersion } from './lib/webUpdates';

export { UpdateButton } from './components/UpdateButton';

/** Keeps the app up to date while it's open. */
export const startUpdates = () => {
  if (window.desktop) {
    startDesktopUpdates(window.desktop.updates);
  } else if (import.meta.env.MODE === 'site') {
    startCheckingWebVersion();
  }
};
