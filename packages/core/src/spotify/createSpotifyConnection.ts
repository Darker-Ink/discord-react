import { MINUTE, SECOND } from '@core/constants';
import { createBackoff } from '@core/lib';
import type { SpotifyPlayer } from './readPlayer';

const ADDRESS = 'wss://dealer.spotify.com/';
const CONNECTION_ID_PREFIX = 'hm://pusher/v1/connections/';
const PING_INTERVAL = 30 * SECOND;
const RETRY_DELAYS = { first: SECOND / 2, longest: MINUTE };

interface ConnectionOptions {
  /** Runs before each try, because a token only lasts for an hour. */
  prepare: () => Promise<string>;

  onChange: (isConnected: boolean) => void;
  onOpen: () => void;

  /** Spotify only sends events when it's asked to with this id. */
  onConnectionId: (connectionId: string) => void;

  onPlayer: (player: SpotifyPlayer) => void;
  onDevicesChange: () => void;
}

interface DealerMessage {
  type: string;
  uri?: string;
  payloads?: { events?: { type: string; event?: { state?: SpotifyPlayer } | null }[] }[];
}

/** Spotify's own socket for what one account plays. It comes back by itself until it's closed. */
export const createSpotifyConnection = (options: ConnectionOptions) => {
  const { prepare, onChange, onOpen, onConnectionId, onPlayer, onDevicesChange } = options;
  const backoff = createBackoff(RETRY_DELAYS);

  let socket: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | undefined;
  let isClosed = false;

  const retry = () => {
    clearInterval(pingTimer);
    socket = null;

    if (!isClosed) {
      onChange(false);
      backoff.retry(() => void connect());
    }
  };

  const handleMessage = ({ type, uri, payloads = [] }: DealerMessage) => {
    if (type !== 'message') {
      return;
    }

    if (uri?.startsWith(CONNECTION_ID_PREFIX)) {
      onConnectionId(decodeURIComponent(uri.slice(CONNECTION_ID_PREFIX.length)));

      return;
    }

    for (const { type: name, event } of payloads.flatMap(({ events }) => events ?? [])) {
      if (name === 'PLAYER_STATE_CHANGED' && event?.state) {
        onPlayer(event.state);
      } else if (name === 'DEVICE_STATE_CHANGED') {
        onDevicesChange();
      }
    }
  };

  const connect = async () => {
    const token = await prepare().catch(() => null);

    if (isClosed) {
      return;
    }

    if (!token) {
      retry();

      return;
    }

    const current = new WebSocket(`${ADDRESS}?access_token=${encodeURIComponent(token)}`);

    socket = current;
    onChange(true);

    current.addEventListener('open', () => {
      backoff.reset();

      pingTimer = setInterval(() => {
        if (current.readyState === WebSocket.OPEN) {
          current.send(JSON.stringify({ type: 'ping' }));
        }
      }, PING_INTERVAL);

      onOpen();
    });

    current.addEventListener('message', ({ data }) => {
      if (typeof data === 'string') {
        handleMessage(JSON.parse(data) as DealerMessage);
      }
    });

    // An error is always followed by it.
    current.addEventListener('close', () => {
      if (socket === current) {
        retry();
      }
    });
  };

  void connect();

  return {
    close: () => {
      isClosed = true;
      backoff.cancel();
      clearInterval(pingTimer);
      socket?.close();
      socket = null;
    },
  };
};

export type SpotifyConnection = ReturnType<typeof createSpotifyConnection>;
