import { app, shell } from 'electron';
import { handle, listen } from '@desktop/ipc';
import { SPOTIFY_CHANNELS } from './channels';

const PROTOCOL = 'spotify:';

/** Only what Spotify can show, like `spotify:track:…`. */
const SPOTIFY_URI = /^spotify:([a-z]+:[A-Za-z0-9]+)?$/;

export const serveSpotify = () => {
  handle(SPOTIFY_CHANNELS.isInstalled, () => app.getApplicationNameForProtocol(`${PROTOCOL}//`) !== '');

  listen(SPOTIFY_CHANNELS.open, (_event, uri = PROTOCOL) => {
    if (typeof uri === 'string' && SPOTIFY_URI.test(uri)) {
      void shell.openExternal(uri);
    }
  });
};
