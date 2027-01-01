import type { TokenStore } from '@discord/core';

/** The messages between the page and the main process. */
export const TOKEN_CHANNELS = {
  load: 'token:load',
  save: 'token:save',
  clear: 'token:clear',
} satisfies Record<keyof TokenStore, string>;
