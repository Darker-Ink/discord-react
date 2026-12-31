import type { TokenStore } from '@discord-react/core';

const KEY = 'discord-react:token';

const browserStore: TokenStore = {
  load: async () => localStorage.getItem(KEY),
  save: async (token) => localStorage.setItem(KEY, token),
  clear: async () => localStorage.removeItem(KEY),
  isPersistent: async () => true,
};

export const tokenStorage = window.desktop?.tokenStore ?? browserStore;
