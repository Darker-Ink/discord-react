import type { Server } from '@discord/core';
import { accounts } from '@/shared/lib/accounts';
import { SERVER_KEY } from './currentServer';

/** Nothing in these is about an account. */
const KEPT_KEYS = new Set([
  'voice',
  'streams',
  'discord-react:settings',
  'discord-react:has-seen-unofficial-notice',
  'discord-react:too-young',
  'discord-react:plugins',
  'discord-react:starting-plugin',
  'discord-react:update-shown-at',
  'discord-react:ignored-devices',
  'discord-react:picker-width',
  'discord-react:panel-widths',
  'discord-react:sidebar-width',
]);

/**
 * Uses another server, or Discord for null. Every token on this device is deleted first, and everything that was saved
 * about the accounts. The page loads again, so nothing of it is left in memory either.
 */
export const switchServer = async (server: Server | null) => {
  await accounts.forgetAll();

  Object.keys(localStorage)
    .filter((key) => !KEPT_KEYS.has(key))
    .forEach((key) => localStorage.removeItem(key));

  sessionStorage.clear();

  if (server) {
    localStorage.setItem(SERVER_KEY, JSON.stringify(server));
  }

  location.reload();
};
