import { omit } from '@core/lib';
import type { SpotifyDevice, SpotifyHost, SpotifyPlaying } from '@core/types';
import { createEventStore } from './createEventStore';

export interface SpotifyAccount {
  isConnected: boolean;

  /** Only Premium can listen along. Null until Spotify says. */
  isPremium: boolean | null;

  /** Everything where Spotify is open. */
  devices: SpotifyDevice[];

  playing: SpotifyPlaying | null;
}

export interface SpotifyState {
  /** By the id of the connected account. */
  accounts: Record<string, SpotifyAccount>;

  /** The Spotify app is on this computer. Only the desktop app can know. */
  isInstalled: boolean;

  /** Who the user listens along with. */
  host: SpotifyHost | null;

  /** What this client last played. */
  lastTrackId: string | null;

  /** Spotify was paused because the user talked for long, and they don't know yet. */
  isPausedForVoice: boolean;
}

const LOGGED_OUT = { accounts: {}, host: null, lastTrackId: null, isPausedForVoice: false };

const NEW_ACCOUNT: SpotifyAccount = { isConnected: false, isPremium: null, devices: [], playing: null };

/** What the user listens to now. */
export const getSpotifyPlaying = ({ accounts }: SpotifyState) => {
  const found = Object.entries(accounts).find(([, { playing }]) => playing);

  return found ? { accountId: found[0], ...found[1].playing! } : null;
};

/** The device that plays, or would when something starts. */
export const getActiveSpotifyDevice = ({ accounts }: SpotifyState) => {
  for (const [accountId, { isConnected, devices }] of Object.entries(accounts)) {
    const device = isConnected ? devices.find(({ is_active: isActive }) => isActive) : undefined;

    if (device) {
      return { accountId, device };
    }
  }

  return null;
};

/** `spotify` in the client keeps it up to date. */
export const createSpotifyStore = createEventStore<SpotifyState>({
  initialState: { ...LOGGED_OUT, isInstalled: false },
  handlers: {
    READY: () => ({ host: null }),

    SPOTIFY_ACCOUNT_CHANGE: ({ accounts }, { accountId, changes }) => ({
      accounts: { ...accounts, [accountId]: { ...(accounts[accountId] ?? NEW_ACCOUNT), ...changes } },
    }),

    SPOTIFY_ACCOUNT_REMOVE: ({ accounts }, { accountId }) => ({ accounts: omit(accounts, accountId) }),
    SPOTIFY_APP_CHANGE: (_state, { isInstalled }) => ({ isInstalled }),
    SPOTIFY_PLAY: (_state, { trackId }) => ({ lastTrackId: trackId }),
    SPOTIFY_HOST_CHANGE: (_state, { host }) => ({ host }),
    SPOTIFY_VOICE_PAUSE_CHANGE: (_state, { isPaused }) => ({ isPausedForVoice: isPaused }),
    LOGOUT: () => LOGGED_OUT,
  },
});
