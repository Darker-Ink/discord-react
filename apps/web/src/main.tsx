import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { startSession } from '@/features/auth';
import '@/shared/lib/cdn';

// Without the token, the first render would leave the page in the address for the login.
await startSession();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
