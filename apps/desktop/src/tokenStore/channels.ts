import type { TokenStore } from '@discord-react/core';

/** The messages between the page and the main process. */
export const TOKEN_CHANNELS = {
  load: 'token:load',
  save: 'token:save',
  clear: 'token:clear',
  isPersistent: 'token:is-persistent',
} satisfies Record<keyof TokenStore, string>;
