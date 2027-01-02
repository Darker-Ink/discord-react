import type { Server } from '@discord/core';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';

const KEY = 'discord-react:is-adding-account';

/** Whether the login is for one more account, and not for picking one of those that are here. */
export const isAddingAccount = () => sessionStorage.getItem(KEY) !== null;

export const stopAddingAccount = () => sessionStorage.removeItem(KEY);

/** Opens the login of a server. The accounts on this device stay logged in. */
export const logInTo = (server: Server | null) => {
  if (accounts.store.getState().accounts.length > 0) {
    sessionStorage.setItem(KEY, 'true');
  }

  return accounts.leaveTo(server);
};

client.subscribe('LOGIN', stopAddingAccount);
