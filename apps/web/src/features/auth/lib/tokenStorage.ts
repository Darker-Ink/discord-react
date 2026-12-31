const KEY = 'discord-react:token';

export const tokenStorage = {
  load: () => localStorage.getItem(KEY),
  save: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
};
