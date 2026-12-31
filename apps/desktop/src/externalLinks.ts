import { shell } from 'electron';

/** Other protocols can start programs on the user's computer. */
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export const openExternalLink = (url: string) => {
  if (SAFE_PROTOCOLS.has(new URL(url).protocol)) {
    void shell.openExternal(url);
  }
};
