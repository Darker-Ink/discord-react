import { getServerId, type Server } from '@core/servers/server';
import type { User } from '@core/types';

/** An account that's logged in on this device. */
export interface SavedAccount extends Pick<User, 'id' | 'username' | 'global_name' | 'avatar' | 'discriminator'> {
  /** What tells it apart from the others. Two servers can have a user with the same id. */
  key: string;

  /** Where the account is. Nothing for Discord. */
  server?: Server;

  /** False when its token isn't accepted anymore, so the user has to log in again. */
  isLoggedIn: boolean;

  /** What was open when the user switched away. */
  lastChannelId?: string;
}

export interface SavedAccounts {
  accounts: SavedAccount[];

  /** The one that opens with the app. */
  currentKey: string | null;

  /** By the key of their account, which says what server they're for. */
  tokens: Record<string, string>;

  /** From a login that wasn't ready yet, so nobody knows whose it is. */
  newToken?: { token: string; serverId?: string };
}

/** Before accounts could be on several servers. All of them were on the same one. */
interface OldAccounts {
  accounts?: Omit<SavedAccount, 'key'>[];
  currentId?: string | null;
  tokens?: Record<string, string>;
  newToken?: string;

  /** The address of its API. Nothing for Discord. */
  serverId?: string;
}

/** Discord's client doesn't keep more than this. */
export const MAX_ACCOUNTS = 5;

export const NO_ACCOUNTS: SavedAccounts = { accounts: [], currentKey: null, tokens: {} };

export const getAccountServerId = ({ server }: Pick<SavedAccount, 'server'>) => server && getServerId(server.endpoints);

const getKey = (serverId: string | undefined, userId: string) => (serverId ? `${serverId} ${userId}` : userId);

const convert = ({ accounts = [], tokens = {}, currentId, newToken, serverId }: OldAccounts, server: Server | null) => {
  // Without the server, nobody knows where the tokens may go.
  if (serverId && serverId !== server?.endpoints.api) {
    return NO_ACCOUNTS;
  }

  const ownServer = serverId && server ? server : undefined;
  const ownServerId = ownServer && getServerId(ownServer.endpoints);
  const toKey = (userId: string) => getKey(ownServerId, userId);

  const converted: SavedAccounts = {
    accounts: accounts.map((account) => ({ ...account, key: toKey(account.id), server: ownServer })),
    currentKey: currentId ? toKey(currentId) : null,
    tokens: Object.fromEntries(Object.entries(tokens).map(([userId, token]) => [toKey(userId), token])),
  };

  return newToken ? { ...converted, newToken: { token: newToken, serverId: ownServerId } } : converted;
};

/** `server` is the one that's used now, for lists that don't say where the accounts are. */
export const parseAccounts = (saved: string | null, server: Server | null): SavedAccounts => {
  if (!saved) {
    return NO_ACCOUNTS;
  }

  try {
    const parsed = JSON.parse(saved) as SavedAccounts | OldAccounts;

    return 'currentKey' in parsed ? { ...NO_ACCOUNTS, ...parsed } : convert(parsed, server);
  } catch {
    // Before there were several accounts, only the token was saved.
    return { ...NO_ACCOUNTS, newToken: { token: saved } };
  }
};

interface PutOptions {
  user: User;
  token: string;

  /** Null for Discord. */
  server: Server | null;
}

/** Changes the account, or adds it. The oldest ones that are too many are forgotten. */
export const putAccount = (saved: SavedAccounts, { user, token, server }: PutOptions): SavedAccounts => {
  const { id, username, global_name, avatar, discriminator } = user;
  const key = getKey(server ? getServerId(server.endpoints) : undefined, id);
  const known = saved.accounts.find((other) => other.key === key);

  const account: SavedAccount = {
    ...known,
    key,
    server: server ?? undefined,
    id,
    username,
    global_name,
    avatar,
    discriminator,
    isLoggedIn: true,
  };

  const accounts = known
    ? saved.accounts.map((other) => (other === known ? account : other))
    : [...saved.accounts, account].slice(-MAX_ACCOUNTS);

  const keys = new Set(accounts.map((other) => other.key));
  const tokens = Object.entries({ ...saved.tokens, [key]: token }).filter(([other]) => keys.has(other));
  const isNew = saved.newToken?.token === token;

  return {
    accounts,
    tokens: Object.fromEntries(tokens),
    currentKey: isNew ? key : saved.currentKey,
    ...(!isNew && saved.newToken && { newToken: saved.newToken }),
  };
};

export const closeAccount = (saved: SavedAccounts, key: string | null): SavedAccounts => {
  return key !== null && saved.currentKey === key ? { ...saved, currentKey: null } : saved;
};

const withoutToken = (saved: SavedAccounts, key: string): SavedAccounts => {
  const { [key]: _token, ...tokens } = saved.tokens;

  return { ...closeAccount(saved, key), tokens };
};

export const forgetAccount = (saved: SavedAccounts, key: string): SavedAccounts => ({
  ...withoutToken(saved, key),
  accounts: saved.accounts.filter((account) => account.key !== key),
});

/** Keeps it in the list, for logging in again. */
export const invalidateAccount = (saved: SavedAccounts, key: string): SavedAccounts => ({
  ...withoutToken(saved, key),
  accounts: saved.accounts.map((account) => (account.key === key ? { ...account, isLoggedIn: false } : account)),
});

/** Nothing unless the account is on this server: no other one may get its token. */
export const getToken = ({ accounts, tokens }: SavedAccounts, key: string | null, serverId: string | undefined) => {
  const account = accounts.find((other) => other.key === key);

  return account && getAccountServerId(account) === serverId && account.key === getKey(serverId, account.id)
    ? tokens[account.key]
    : undefined;
};

/** Of the account that was open the last time, if it's on this server. */
export const getOpenToken = (saved: SavedAccounts, serverId: string | undefined): string | undefined => {
  const { newToken, currentKey } = saved;

  return newToken && newToken.serverId === serverId ? newToken.token : getToken(saved, currentKey, serverId);
};
