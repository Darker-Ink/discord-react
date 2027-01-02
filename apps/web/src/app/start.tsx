import 'discord-mana/languages';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { startBackground } from '@/app/background';
import { startSession } from '@/features/auth';
import { startLocaleSync } from '@/features/language';
import { startLinks } from '@/features/links';
import { startNotifications } from '@/features/notifications';
import {
  finishStart,
  onPatchChange,
  startPlugins,
  stopAfterCrash,
  stopAfterError,
  watchPluginFiles,
} from '@/features/plugins';
import { startThemeSync } from '@/features/themes';
import { startFocusReports } from '@/shared/lib/reportFocus';
import '@/shared/lib/cdn';

startThemeSync();
startFocusReports();
startBackground();
startLinks();
startNotifications();
watchPluginFiles();

// Without the token, the first render would leave the page in the address for the login. It also needs its text.
await Promise.all([startSession(), startLocaleSync(), startPlugins()]);

let version = 0;

const Root = () => {
  useEffect(finishStart, []);

  return (
    <StrictMode>
      <App />
    </StrictMode>
  );
};

const root = createRoot(document.getElementById('root')!, {
  // Something in the app shows its own error for these.
  onCaughtError: (error) => {
    console.error(error);
    stopAfterError(error);
  },

  onUncaughtError: (error) => {
    reportError(error);

    // React removed everything, so without a plugin to stop there's nothing to try again with.
    if (stopAfterCrash(error)) {
      renderAgain();
    }
  },
});

const render = () => root.render(<Root key={version} />);

let isWaiting = false;

/** From the start, because hooks and components aren't the same anymore. Once for all changes of a moment. */
const renderAgain = () => {
  if (isWaiting) {
    return;
  }

  isWaiting = true;

  queueMicrotask(() => {
    isWaiting = false;
    version += 1;
    render();
  });
};

render();
onPatchChange(renderAgain);
