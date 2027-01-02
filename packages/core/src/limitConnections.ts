import { getDiscordPolicy } from './contentSecurityPolicy';

const ID = 'discord-only';

/** It stays until the page loads again. */
export const isLimited = () => document.getElementById(ID) !== null;

/**
 * From now on, the page only reaches Discord and what belongs to it. The headers allow more, because people can use other
 * servers. Call it before the token of an account on Discord is used.
 */
export const limitConnections = () => {
  if (isLimited()) {
    return;
  }

  const policy = document.createElement('meta');

  policy.id = ID;
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = getDiscordPolicy();

  document.head.append(policy);
};
