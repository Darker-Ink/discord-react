import { createStore } from 'zustand/vanilla';
import { Routes } from '@core/constants';
import type { Client } from '@core/createClient';
import type { TokenStore } from '@core/desktop';
import { isEqual } from '@core/lib';
import { APIError } from '@core/rest';
import { getServerId } from '@core/servers';
import type { User } from '@core/types';
import {
  forgetAccount,
  getOpenToken,
  invalidateAccount,
  NO_ACCOUNTS,
  parseAccounts,
  putAccount,
  type SavedAccount,
  type SavedAccounts,
} from './savedAccounts';

export interface AccountsState {
  accounts: SavedAccount[];

  /** The account that's open. Null while nobody is logged in. */
  currentId: string | null;
}

/**
 * The accounts on this device, and switching between them. It saves the tokens, so the app doesn't do that itself: call
 * `start` once in place of `auth.start`, and everything else follows the client's logins and logouts.
 */
export const createAccounts = (client: Client, tokenStore: Pick<TokenStore, 'load' | 'save' | 'clear'>) => {
  const serverId = getServerId(client.endpoints);
  const store = createStore<AccountsState>(() => ({ accounts: [], currentId: null }));

  /** Tokens stay in here, they're not for plugins that read stores. */
  let saved: SavedAccounts = parseAccounts(null, serverId);

  let writing = Promise.resolve();

  const write = () => {
    const text = saved.accounts.length > 0 || saved.newToken ? JSON.stringify(saved) : null;

    // One after the other, or an old list could be written last.
    writing = writing
      .then(() => (text ? tokenStore.save(text) : tokenStore.clear()))
      .catch((error: unknown) => console.warn("The accounts couldn't be saved", error));
  };

  const set = (next: SavedAccounts) => {
    if (isEqual(saved, next)) {
      return;
    }

    saved = next;
    store.setState({ accounts: next.accounts, currentId: next.currentId });
    write();
  };

  client.subscribe('LOGIN', ({ token }) => {
    const { currentId } = saved;

    // Discord can replace the token of a session that's open.
    set(
      currentId && client.stores.session.getState().isReady
        ? { ...saved, tokens: { ...saved.tokens, [currentId]: token } }
        : { ...saved, currentId: null, newToken: token },
    );
  });

  const update = (user: User) => {
    const { token } = client.stores.session.getState();

    if (token) {
      set(putAccount(saved, user, token));
    }
  };

  client.subscribe('READY', ({ user }) => update(user));

  client.subscribe('USER_UPDATE', () => {
    const { user } = client.stores.currentUser.getState();

    if (user) {
      update(user);
    }
  });

  client.subscribe('LOGOUT', ({ reason }) => {
    const { currentId, newToken: _newToken, ...rest } = saved;
    const loggedOut: SavedAccounts = { ...rest, currentId: null };

    if (!currentId || reason === 'switch') {
      set(loggedOut);
    } else {
      set((reason === 'user' ? forgetAccount : invalidateAccount)(loggedOut, currentId));
    }
  });

  const open = (token: string) => client.auth.start(token);

  return {
    /** A store with the list, without the tokens. */
    store,

    /** Logs in to the account that was open the last time. Resolves with whether there's one. */
    start: async () => {
      const text = await tokenStore.load().catch(() => null);

      saved = parseAccounts(text, serverId);
      store.setState({ accounts: saved.accounts, currentId: saved.currentId });

      const token = getOpenToken(saved);

      if (token) {
        open(token);
      }

      return token !== undefined;
    },

    /**
     * Resolves with false when the user has to log in to it again. The open channel is kept for when they come back:
     * `lastChannelId` of the account.
     */
    switchTo: async (userId: string, openChannelId?: string) => {
      const token = saved.tokens[userId];

      if (!token) {
        return false;
      }

      if (userId !== saved.currentId) {
        // What the user just changed would be gone.
        await client.settings.flush();

        const leave = (account: SavedAccount) =>
          account.id === saved.currentId ? { ...account, lastChannelId: openChannelId } : account;

        set({ ...saved, accounts: saved.accounts.map(leave) });
        open(token);
      }

      return true;
    },

    /** Logs out of an account and forgets it, also when it isn't the open one. */
    logOut: async (userId: string) => {
      if (userId === saved.currentId) {
        await client.auth.logout();

        return;
      }

      const token = saved.tokens[userId];

      set(forgetAccount(saved, userId));

      if (token) {
        await client.auth.logoutToken(token);
      }
    },

    /** Forgets every account on this device. Call it before another server is used. */
    forgetAll: async () => {
      set({ ...NO_ACCOUNTS, serverId });
      write();
      await writing;
    },

    /** Finds out which of the others have to log in again. Call it when the list is shown. */
    check: async () => {
      const others = Object.entries(saved.tokens).filter(([userId]) => userId !== saved.currentId);

      const checks = others.map(async ([userId, token]) => {
        try {
          const user = await client.rest.get<User>(Routes.me.root, {
            headers: { Authorization: token },
            withoutToken: true,
          });

          return user.id === userId;
        } catch (error) {
          // Anything else says nothing about the token.
          return !(error instanceof APIError && (error.status === 401 || error.status === 403));
        }
      });

      const isValid = await Promise.all(checks);
      const invalid = others.filter((_account, index) => !isValid[index]);

      set(invalid.reduce((accounts, [userId]) => invalidateAccount(accounts, userId), saved));
    },
  };
};

export type Accounts = ReturnType<typeof createAccounts>;
