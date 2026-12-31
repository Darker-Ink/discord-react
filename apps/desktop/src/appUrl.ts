import { app } from 'electron';
import { APP_URL } from './protocol';

const devUrl = app.isPackaged ? undefined : process.env.DISCORD_REACT_DEV_URL;

/** The app's own files, or Vite's server during development. */
export const START_URL = new URL(devUrl ?? APP_URL);

// Node gives custom schemes an opaque origin, so the parts are compared instead.
export const isAppUrl = (url: string) => {
  const { protocol, host } = new URL(url);

  return protocol === START_URL.protocol && host === START_URL.host;
};
