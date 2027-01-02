import { createStore } from 'zustand/vanilla';
import { Routes } from '@core/constants';
import type { Client } from '@core/createClient';
import type { TokenStore } from '@core/desktop';
import { isEqual } from '@core/lib';
import { APIError } from '@core/rest';
import { getServerId, leaveServer, type Server } from '@core/servers';
import type { User } from '@core/types';
import {
  closeAccount,
  forgetAccount,
  getAccountServerId,
  getOpenToken,
  getToken,
  invalidateAccount,
  NO_ACCOUNTS,
  parseAccounts,
  putAccount,
  type SavedAccount,
  type SavedAccounts,
} from './savedAccounts';

/** Only one tab at a time changes what's saved. */
const LOCK = 'discord-accounts';

export interface AccountsState {
  accounts: SavedAccount[];

  /** The account that's open. Null while nobody is logged in. */
  currentKey: string | null;
}

export interface AccountsOptions {
  client: Client;
  tokenStore: Pick<TokenStore, 'load' | 'save' | 'clear'>;

  /** The one that the client uses, or null for Discord. */
  server: Server | null;

  /** Starts the app again with another server. The account that was picked opens then. */
  openServer: (server: Server | null) => void;
}

type Change = (saved: SavedAccounts) => SavedAccounts;

/**
 * The accounts on this device, and switching between them. It saves the tokens, so the app doesn't do that itself: call
 * `start` once in place of `auth.start`, and everything else follows the client's logins and logouts.
 *
 * They can be on several servers, but the client only ever talks to one. So for an account somewhere else, the whole app
 * starts again.
 */
export const createAccounts = ({ client, tokenStore, server, openServer }: AccountsOptions) => {
  const serverId = getServerId(client.endpoints);
  const store = createStore<AccountsState>(() => ({ accounts: [], currentKey: null }));

  /** Tokens stay in here, they're not for plugins that read stores. */
  let saved = NO_ACCOUNTS;

  /** The account that's open here. Another tab can have another one. */
  let currentKey: string | null = null;

  let writing: Promise<unknown> = Promise.resolve();
  let waiting = 0;

  /** The app is about to start again. */
  let isLeaving = false;

  const show = (next: SavedAccounts) => {
    saved = next;

    const state = { accounts: next.accounts, currentKey };

    if (!isEqual(store.getState(), state)) {
      store.setState(state);
    }
  };

  const read = async () => parseAccounts(await tokenStore.load(), server);

  /** Changes what's saved now, and not what this tab knows of it, or it would undo what other tabs did. */
  const write = async (change: Change) => {
    const before = await read();
    const after = change(before);

    if (!isEqual(before, after)) {
      const isEmpty = after.accounts.length === 0 && !after.newToken;

      await (isEmpty ? tokenStore.clear() : tokenStore.save(JSON.stringify(after)));
    }

    return after;
  };

  const update = (change: Change) => {
    show(change(saved));
    waiting += 1;

    writing = writing
      .then(() => navigator.locks.request(LOCK, () => write(change)))
      .then(
        (after) => {
          waiting -= 1;

          // Otherwise it misses what's still waiting.
          if (waiting === 0) {
            show(after);
          }
        },
        (error: unknown) => {
          waiting -= 1;
          console.warn("The accounts couldn't be saved", error);
        },
      );

    return writing;
  };

  client.subscribe('LOGIN', ({ token }) => {
    const key = currentKey;

    // Discord can replace the token of a session that's open.
    if (key && client.stores.session.getState().isReady) {
      void update((all) => ({ ...all, tokens: { ...all.tokens, [key]: token } }));

      return;
    }

    currentKey = null;
    void update((all) => ({ ...all, currentKey: null, newToken: { token, serverId } }));
  });

  const updateUser = (user: User) => {
    const { token } = client.stores.session.getState();

    if (token) {
      void update((all) => putAccount(all, { user, token, server }));
    }
  };

  client.subscribe('READY', ({ user }) => {
    const { token } = client.stores.session.getState();

    if (token) {
      const isThis = ({ id, ...account }: SavedAccount) => id === user.id && getAccountServerId(account) === serverId;

      currentKey = putAccount(saved, { user, token, server }).accounts.find(isThis)?.key ?? null;
      updateUser(user);
    }
  });

  client.subscribe('USER_UPDATE', () => {
    const { user } = client.stores.currentUser.getState();

    if (user) {
      updateUser(user);
    }
  });

  client.subscribe('LOGOUT', ({ reason }) => {
    const key = currentKey;

    currentKey = null;

    void update(({ newToken, ...all }) => {
      const others = newToken && newToken.serverId !== serverId ? { ...all, newToken } : all;

      if (!key || reason === 'switch') {
        return closeAccount(others, key);
      }

      return (reason === 'user' ? forgetAccount : invalidateAccount)(others, key);
    });
  });

  const find = (key: string) => saved.accounts.find((account) => account.key === key);

  const isHere = (account: SavedAccount) => getAccountServerId(account) === serverId;

  /** Nothing can happen in between anymore, so the last choice doesn't mix with this one. */
  const leaveFor = async (next: Server | null, change: Change) => {
    if (isLeaving) {
      return;
    }

    isLeaving = true;
    await update(change);
    openServer(next);
  };

  return {
    /** A store with the list, without the tokens. */
    store,

    /** Logs in to the account that was open the last time. Resolves with whether there's one. */
    start: async () => {
      const all = await read().catch(() => NO_ACCOUNTS);
      const token = getOpenToken(all, serverId);

      currentKey = token && !all.newToken ? all.currentKey : null;
      show(all);

      if (token) {
        client.auth.start(token);
      }

      return token !== undefined;
    },

    /** Call it when something else changed what's saved, like another tab. */
    refresh: async () => {
      const all = await read().catch(() => null);

      if (all && waiting === 0) {
        show(all);
      }
    },

    isHere,

    /**
     * Resolves with false when the user has to log in to it again. The open channel is kept for when they come back:
     * `lastChannelId` of the account.
     */
    switchTo: async (key: string, openChannelId?: string) => {
      const account = find(key);

      if (!account || !saved.tokens[key]) {
        return false;
      }

      if (key === currentKey || isLeaving) {
        return true;
      }

      const leftKey = currentKey;

      // What the user just changed would be gone.
      await client.settings.flush();

      // Another choice was faster. A login now would be in the way of the account that opens next.
      if (isLeaving) {
        return true;
      }

      const leave: Change = (all) => ({
        ...all,

        accounts: all.accounts.map((other) =>
          other.key === leftKey ? { ...other, lastChannelId: openChannelId } : other,
        ),
      });

      if (!isHere(account)) {
        await leaveFor(account.server ?? null, ({ newToken: _newToken, ...all }) => ({
          ...leave(all),
          currentKey: key,
        }));

        return true;
      }

      const token = getToken(saved, key, serverId);

      if (!token) {
        return false;
      }

      void update(leave);
      client.auth.start(token);

      return true;
    },

    /** For logging in somewhere else. The account that's open stays logged in, and can be picked again. */
    leaveTo: async (next: Server | null) => {
      await client.settings.flush();
      await leaveFor(next, ({ newToken: _newToken, ...all }) => ({ ...all, currentKey: null }));
    },

    /** Logs out of an account and forgets it, also when it isn't the open one. */
    logOut: async (key: string) => {
      if (key === currentKey) {
        await client.auth.logout();

        return;
      }

      const account = find(key);
      const token = saved.tokens[key];

      await update((all) => forgetAccount(all, key));

      if (account && token) {
        await (isHere(account) ? client.auth.logoutToken(token) : leaveServer(account.server ?? null, token));
      }
    },

    /**
     * Finds out which of the others have to log in again. Call it when the list is shown. Those on other servers only
     * find out once they're open.
     */
    check: async () => {
      const others = saved.accounts.filter((account) => account.key !== currentKey && isHere(account));

      const checks = others.map(async ({ id, key }) => {
        const token = getToken(saved, key, serverId);

        if (!token) {
          return null;
        }

        try {
          const user = await client.rest.get<User>(Routes.me.root, {
            headers: { Authorization: token },
            withoutToken: true,
          });

          return user.id === id ? null : { key, token };
        } catch (error) {
          // Anything else says nothing about the token.
          return error instanceof APIError && (error.status === 401 || error.status === 403) ? { key, token } : null;
        }
      });

      const invalid = (await Promise.all(checks)).filter((result) => result !== null);

      if (invalid.length > 0) {
        // The user may have logged in to one again meanwhile.
        void update((all) =>
          invalid
            .filter(({ key, token }) => all.tokens[key] === token)
            .reduce((accounts, { key }) => invalidateAccount(accounts, key), all),
        );
      }
    },
  };
};

export type Accounts = ReturnType<typeof createAccounts>;
