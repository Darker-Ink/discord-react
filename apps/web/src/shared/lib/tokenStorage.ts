import type { TokenStore } from '@discord/core';

export const TOKEN_KEY = 'discord-react:token';

const browserStore: TokenStore = {
  load: async () => localStorage.getItem(TOKEN_KEY),
  save: async (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: async () => localStorage.removeItem(TOKEN_KEY),
};

export const tokenStorage = window.desktop?.tokenStore ?? browserStore;
