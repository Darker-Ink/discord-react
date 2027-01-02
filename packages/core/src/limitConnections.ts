import type { SavedAccount } from './accounts/savedAccounts';
import { DIRECTIVES, OTHER_SERVERS } from './contentSecurityPolicy';
import { getLogoutAddress } from './servers/leaveServer';
import type { Server } from './servers/server';

const ID = 'discord-only';

/** Of other servers, only the avatars of the user's accounts there, and logging out of them. */
const getPolicy = (servers: Server[]) => {
  const extra: Record<string, string[]> = {
    'img-src': servers.map(({ endpoints }) => `${endpoints.cdn}/avatars/`),
    'connect-src': servers.map(getLogoutAddress),
  };

  return Object.keys(OTHER_SERVERS)
    .map((name) => [name, ...DIRECTIVES[name]!, ...(extra[name] ?? [])].join(' '))
    .join('; ');
};

/** It stays until the page loads again. */
export const isLimited = () => document.getElementById(ID) !== null;

/**
 * From now on, the page only reaches Discord and what belongs to it. The headers allow more, because people can use other
 * servers. Call it before the token of an account on Discord is used, with the accounts on this device.
 */
export const limitConnections = (accounts: Pick<SavedAccount, 'server'>[]) => {
  if (isLimited()) {
    return;
  }

  const policy = document.createElement('meta');

  policy.id = ID;
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = getPolicy(accounts.flatMap(({ server }) => server ?? []));

  document.head.append(policy);
};
