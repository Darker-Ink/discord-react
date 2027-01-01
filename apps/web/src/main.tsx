import 'discord-mana/languages';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { startSession } from '@/features/auth';
import { startLocaleSync } from '@/features/language';
import { startThemeSync } from '@/features/themes';
import { startFocusReports } from '@/shared/lib/reportFocus';
import '@/shared/lib/cdn';

startThemeSync();
startFocusReports();

// Without the token, the first render would leave the page in the address for the login. It also needs its text.
await Promise.all([startSession(), startLocaleSync()]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
