import type { User } from '@core/types';

/** An account that's logged in on this device. */
export interface SavedAccount extends Pick<User, 'id' | 'username' | 'global_name' | 'avatar' | 'discriminator'> {
  /** False when Discord doesn't accept its token anymore, so the user has to log in again. */
  isLoggedIn: boolean;

  /** What was open when the user switched away. */
  lastChannelId?: string;
}

export interface SavedAccounts {
  accounts: SavedAccount[];
  currentId: string | null;
  tokens: Record<string, string>;

  /** From a login that wasn't ready yet, so nobody knows whose it is. */
  newToken?: string;

  /** Where the tokens are from, see `getServerId`. Nothing for Discord. */
  serverId?: string;
}

/** Discord's client doesn't keep more than this. */
export const MAX_ACCOUNTS = 5;

export const NO_ACCOUNTS: SavedAccounts = { accounts: [], currentId: null, tokens: {} };

const parse = (saved: string): SavedAccounts => {
  try {
    return { ...NO_ACCOUNTS, ...(JSON.parse(saved) as Partial<SavedAccounts>) };
  } catch {
    // Before there were several accounts, only the token was saved.
    return { ...NO_ACCOUNTS, newToken: saved };
  }
};

/** None when they're from another server than the one that's used now: it must never get their tokens. */
export const parseAccounts = (saved: string | null, serverId: string | undefined): SavedAccounts => {
  const accounts = saved ? parse(saved) : NO_ACCOUNTS;

  return accounts.serverId === serverId ? accounts : { ...NO_ACCOUNTS, serverId };
};

/** Changes the account, or adds it. The oldest ones that are too many are forgotten. */
export const putAccount = (saved: SavedAccounts, user: User, token: string): SavedAccounts => {
  const { id, username, global_name, avatar, discriminator } = user;
  const known = saved.accounts.find((other) => other.id === id);
  const account: SavedAccount = { ...known, id, username, global_name, avatar, discriminator, isLoggedIn: true };

  const accounts = known
    ? saved.accounts.map((other) => (other === known ? account : other))
    : [...saved.accounts, account].slice(-MAX_ACCOUNTS);

  const ids = new Set(accounts.map((other) => other.id));
  const tokens = Object.entries({ ...saved.tokens, [id]: token }).filter(([userId]) => ids.has(userId));

  return { accounts, currentId: id, tokens: Object.fromEntries(tokens), serverId: saved.serverId };
};

export const forgetAccount = (saved: SavedAccounts, userId: string): SavedAccounts => {
  const { [userId]: _token, ...tokens } = saved.tokens;

  return { ...saved, accounts: saved.accounts.filter(({ id }) => id !== userId), tokens };
};

/** Keeps it in the list, for logging in again. */
export const invalidateAccount = (saved: SavedAccounts, userId: string): SavedAccounts => {
  const { [userId]: _token, ...tokens } = saved.tokens;

  const accounts = saved.accounts.map((account) =>
    account.id === userId ? { ...account, isLoggedIn: false } : account,
  );

  return { ...saved, accounts, tokens };
};

/** Of the account that was open the last time. */
export const getOpenToken = ({ newToken, tokens, currentId }: SavedAccounts): string | undefined => {
  return newToken ?? tokens[currentId ?? ''];
};
