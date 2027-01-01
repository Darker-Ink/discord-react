import { app } from 'electron';
import { APP_URL } from './protocol';

const devUrl = app.isPackaged ? undefined : process.env.INKCORD_DEV_URL;

/** The app's own files, or Vite's server during development. */
export const START_URL = new URL(devUrl ?? APP_URL);

/** Put together by hand, because Node gives custom schemes none. */
export const APP_ORIGIN = `${START_URL.protocol}//${START_URL.host}`;

// For the same reason, the parts are compared here.
export const isAppUrl = (url: string) => {
  const { protocol, host } = new URL(url);

  return protocol === START_URL.protocol && host === START_URL.host;
};
