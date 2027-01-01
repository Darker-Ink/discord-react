import 'discord-mana/languages';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { startBackground } from '@/app/background';
import { startSession } from '@/features/auth';
import { startLocaleSync } from '@/features/language';
import { startLinks } from '@/features/links';
import { startNotifications } from '@/features/notifications';
import { startPlugins } from '@/features/plugins';
import { startThemeSync } from '@/features/themes';
import { startFocusReports } from '@/shared/lib/reportFocus';
import { restoreAddress } from '@/shared/lib/restoreAddress';
import '@/shared/lib/cdn';

restoreAddress();
startThemeSync();
startFocusReports();
startBackground();
startLinks();
startNotifications();
void startPlugins();

// Without the token, the first render would leave the page in the address for the login. It also needs its text.
await Promise.all([startSession(), startLocaleSync()]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
