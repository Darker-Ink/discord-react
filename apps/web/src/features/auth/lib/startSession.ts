import { closeAllModals } from 'discord-mana';
import { captchaStore } from '@/shared/lib/captcha';
import { client } from '@/shared/lib/client';
import { tokenStorage } from './tokenStorage';

const warn = (error: unknown) => console.warn("The login couldn't be saved or removed.", error);

/** Logs in with the saved token and keeps it up to date. Call it once, before the first render. */
export const startSession = async () => {
  client.subscribe('LOGIN', ({ token }) => tokenStorage.save(token).catch(warn));

  client.subscribe('LOGOUT', () => {
    void tokenStorage.clear().catch(warn);

    // They're about the account, and the login can need a captcha of its own.
    captchaStore.getState().request?.resolve(null);
    closeAllModals();
  });

  const token = await tokenStorage.load().catch(() => null);

  if (token) {
    client.auth.start(token);
  }
};
