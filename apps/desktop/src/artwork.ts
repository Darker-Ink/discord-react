import { session } from 'electron';

const ARTWORK = 'https://cdn.discordapp.com/assets/*';

/** Discord's server only lets its own site read these animations, and the app has another address. */
export const allowArtwork = () => {
  session.defaultSession.webRequest.onHeadersReceived({ urls: [ARTWORK] }, ({ responseHeaders }, respond) => {
    respond({ responseHeaders: { ...responseHeaders, 'access-control-allow-origin': ['*'] } });
  });
};
