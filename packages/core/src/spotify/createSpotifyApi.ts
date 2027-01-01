import { ErrorCode, Routes, SECOND } from '@core/constants';
import { wait } from '@core/lib';
import { APIError, type Rest } from '@core/rest';
import type { SpotifyDevice } from '@core/types';
import type { SpotifyPlayer } from './readPlayer';

const API = 'https://api.spotify.com/v1';

/** Spotify took the request but has to do it yet, like when a device just woke up. */
const ACCEPTED = 202;

const UNAUTHORIZED = 401;
const ACCEPTED_WAIT = 5 * SECOND;
const NOTIFICATION_TRIES = 3;

/** Without the address, because nothing about the account should end up in a log. */
export class SpotifyError extends Error {
  constructor(readonly status: number) {
    super(`Spotify answered with ${status}`);
  }
}

interface SpotifyRequest {
  method?: 'GET' | 'PUT';
  query?: Record<string, string | undefined>;
  body?: unknown;

  /** False when it should fail while Spotify isn't done with it. */
  retriesAccepted?: boolean;
}

interface PlayOptions {
  trackId: string;
  type: string;
  deviceId: string;

  /** In milliseconds. */
  position?: number;

  /** The album or playlist that goes on after the track. */
  contextUri?: string;

  isRepeating?: boolean;
}

interface ApiOptions {
  rest: Rest;

  /** The user took the access away on Spotify's side. */
  onRevoked: (accountId: string) => void;
}

const send = async (path: string, token: string, { method = 'GET', query = {}, body }: SpotifyRequest) => {
  const url = new URL(path.startsWith(API) ? path : `${API}${path}`);

  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) {
      url.searchParams.set(name, value);
    }
  }

  const response = await fetch(url, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { authorization: `Bearer ${token}`, ...(body !== undefined && { 'content-type': 'application/json' }) },
  });

  if (!response.ok || response.status === ACCEPTED) {
    throw new SpotifyError(response.status);
  }

  const text = await response.text();

  // Some answers are only words.
  return response.headers.get('content-type')?.includes('json') && text ? (JSON.parse(text) as unknown) : null;
};

/** Talks to Spotify as the user, with the tokens that Discord gives for their connected accounts. */
export const createSpotifyApi = ({ rest, onRevoked }: ApiOptions) => {
  /** By account. They stay in here, stores are for plugins too. */
  const tokens = new Map<string, string>();

  const refreshToken = async (accountId: string) => {
    try {
      const { access_token: token } = await rest.get<{ access_token: string }>(
        Routes.me.connectionToken('spotify', accountId),
      );

      tokens.set(accountId, token);

      return token;
    } catch (error) {
      if (error instanceof APIError && error.code === ErrorCode.ConnectionRevoked) {
        onRevoked(accountId);
      }

      throw error;
    }
  };

  const getToken = async (accountId: string) => tokens.get(accountId) ?? refreshToken(accountId);

  const request = async <Answer>(accountId: string, path: string, options: SpotifyRequest = {}) => {
    try {
      return (await send(path, await getToken(accountId), options)) as Answer;
    } catch (error) {
      const status = error instanceof SpotifyError ? error.status : 0;
      const isAccepted = status === ACCEPTED && options.retriesAccepted !== false;

      if (status !== UNAUTHORIZED && !isAccepted) {
        throw error;
      }

      if (isAccepted) {
        await wait(ACCEPTED_WAIT);
      }

      return (await send(path, await refreshToken(accountId), options)) as Answer;
    }
  };

  return {
    getToken,

    forgetToken: (accountId: string) => void tokens.delete(accountId),

    isPremium: async (accountId: string) => {
      const { product } = await request<{ product?: string }>(accountId, '/me');

      return product === 'premium';
    },

    getDevices: async (accountId: string) => {
      const answer = await request<{ devices: SpotifyDevice[] } | null>(accountId, '/me/player/devices');

      return answer?.devices ?? null;
    },

    /** Null when nothing plays anywhere. */
    getPlayer: (accountId: string) => {
      return request<SpotifyPlayer | null>(accountId, '/me/player', {
        query: { additional_types: 'track,episode' },
        retriesAccepted: false,
      });
    },

    /** An album or playlist by the address that Spotify gave. */
    get: <Answer>(accountId: string, address: string) => request<Answer>(accountId, address),

    /** Asks for events over the connection with this id. */
    watchPlayer: async (accountId: string, connectionId: string) => {
      for (let attempt = 1; attempt <= NOTIFICATION_TRIES; attempt += 1) {
        try {
          return await request(accountId, '/me/notifications/player', {
            method: 'PUT',
            query: { connection_id: connectionId },
          });
        } catch (error) {
          if (attempt === NOTIFICATION_TRIES) {
            throw error;
          }

          await wait(ACCEPTED_WAIT);
        }
      }
    },

    play: async (
      accountId: string,
      { trackId, type, deviceId, position = 0, contextUri, isRepeating }: PlayOptions,
    ) => {
      const uri = `spotify:${encodeURIComponent(type)}:${encodeURIComponent(trackId)}`;
      const source = contextUri ? { context_uri: contextUri, offset: { uri } } : { uris: [uri] };

      await request(accountId, '/me/player/play', {
        method: 'PUT',
        query: { device_id: deviceId },
        body: { ...source, position_ms: position },
      });

      if (isRepeating !== undefined) {
        await request(accountId, '/me/player/repeat', {
          method: 'PUT',
          query: { device_id: deviceId, state: isRepeating ? 'context' : 'off' },
        });
      }
    },

    pause: (accountId: string) => request(accountId, '/me/player/pause', { method: 'PUT' }),
  };
};

export type SpotifyApi = ReturnType<typeof createSpotifyApi>;
