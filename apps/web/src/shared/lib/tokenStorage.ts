import type { TokenStore } from '@discord/core';

const KEY = 'discord-react:token';

const browserStore: TokenStore = {
  load: async () => localStorage.getItem(KEY),
  save: async (token) => localStorage.setItem(KEY, token),
  clear: async () => localStorage.removeItem(KEY),
};

export const tokenStorage = window.desktop?.tokenStore ?? browserStore;
