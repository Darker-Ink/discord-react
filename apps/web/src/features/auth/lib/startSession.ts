import { closeAllModals } from 'discord-mana';
import { captchaStore } from '@/shared/lib/captcha';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';

/** Logs in to the account that was open the last time. Call it once, before the first render. */
export const startSession = async () => {
  client.subscribe('LOGOUT', () => {
    // They're about the account, and the login can need a captcha of its own.
    captchaStore.getState().request?.resolve(null);
    closeAllModals();
  });

  await accounts.start();
};
