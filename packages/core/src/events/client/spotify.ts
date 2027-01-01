import type { SpotifyAccount } from '@core/stores/spotify';
import type { SpotifyHost } from '@core/types';

export interface SpotifyClientEvents {
  /** By the id of the connected account. */
  SPOTIFY_ACCOUNT_CHANGE: { accountId: string; changes: Partial<SpotifyAccount> };

  SPOTIFY_ACCOUNT_REMOVE: { accountId: string };

  /** Whether the Spotify app is on this computer. */
  SPOTIFY_APP_CHANGE: { isInstalled: boolean };

  /** The client told Spotify to play something. */
  SPOTIFY_PLAY: { trackId: string };

  /** Null when the user stops listening along. */
  SPOTIFY_HOST_CHANGE: { host: SpotifyHost | null };

  /** Spotify was paused because the user talked for long, or they've read that it was. */
  SPOTIFY_VOICE_PAUSE_CHANGE: { isPaused: boolean };
}
