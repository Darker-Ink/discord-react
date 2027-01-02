import { limitConnections } from '@discord/core';
import { closeAllModals } from 'discord-mana';
import { finishSwitch } from '@/features/account';
import { captchaStore } from '@/shared/lib/captcha';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';
import { currentServerId } from '@/shared/lib/server/currentServer';

/** Logs in to the account that was open the last time. Call it once, before the first render. */
export const startSession = async () => {
  if (!currentServerId) {
    client.subscribe('LOGIN', () => limitConnections(accounts.store.getState().accounts));
  }

  client.subscribe('LOGOUT', () => {
    // They're about the account, and the login can need a captcha of its own.
    captchaStore.getState().request?.resolve(null);
    closeAllModals();
  });

  const stopSwitch = finishSwitch();

  if (!(await accounts.start())) {
    stopSwitch?.();
  }
};
