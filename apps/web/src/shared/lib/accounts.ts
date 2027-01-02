import { createAccounts } from '@discord/core';
import { client } from './client';
import { currentServer, openServer } from './server/currentServer';
import { TOKEN_KEY, tokenStorage } from './tokenStorage';

/** The accounts on this device. A login while another one is open adds to them. */
export const accounts = createAccounts({ client, tokenStore: tokenStorage, server: currentServer, openServer });

// Only other tabs cause it.
addEventListener('storage', ({ key }) => {
  if (key === TOKEN_KEY || key === null) {
    void accounts.refresh();
  }
});
