import { client } from '@/shared/lib/client';
import { tokenStorage } from './tokenStorage';

/** Keeps the saved token up to date, and logs in with it. Call it once, when the app starts. */
export const startSession = () => {
  client.subscribe('LOGIN', ({ token }) => tokenStorage.save(token));
  client.subscribe('LOGOUT', () => tokenStorage.clear());

  const token = tokenStorage.load();

  if (token) {
    client.auth.start(token);
  }
};
