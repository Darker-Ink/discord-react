import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import { limitCalls } from '@core/lib';
import { createSpotifyConnection, type SpotifyConnection } from '@core/spotify/createSpotifyConnection';
import type { SpotifyApi } from '@core/spotify/createSpotifyApi';
import type { SpotifyPlayer } from '@core/spotify/readPlayer';
import type { SpotifyAccount } from '@core/stores/spotify';

interface WatchOptions {
  api: SpotifyApi;

  /** Null when nothing plays. */
  onPlayer: (accountId: string, player: SpotifyPlayer | null) => void;
}

/** One change of a device comes as many events. */
const DEVICE_LIMIT = { calls: 1, every: 3 * SECOND };

/** Keeps a connection to Spotify for every account that the user connected. */
export const watchAccounts = ({ stores, dispatcher }: ActionContext, { api, onPlayer }: WatchOptions) => {
  const connections = new Map<string, SpotifyConnection>();

  const change = (accountId: string, changes: Partial<SpotifyAccount>) => {
    // Answers can come after the account is gone.
    if (connections.has(accountId)) {
      dispatcher.dispatch('SPOTIFY_ACCOUNT_CHANGE', { accountId, changes });
    }
  };

  const loadPlayer = async (accountId: string) => {
    const player = await api.getPlayer(accountId).catch(() => null);

    if (connections.has(accountId)) {
      onPlayer(accountId, player);
    }
  };

  const loadDevices = async (accountId: string) => {
    const devices = await api.getDevices(accountId).catch(() => null);

    if (devices) {
      change(accountId, { devices });
    }
  };

  const loadPremium = async (accountId: string) => {
    const isPremium = await api.isPremium(accountId).catch(() => null);

    change(accountId, { isPremium });

    return isPremium;
  };

  const connect = (accountId: string) => {
    const connection = createSpotifyConnection({
      prepare: async () => {
        await loadPlayer(accountId);

        return api.getToken(accountId);
      },

      onChange: (isConnected) => change(accountId, { isConnected }),

      onOpen: () => {
        void loadPremium(accountId);
        void loadDevices(accountId);
      },

      onConnectionId: (connectionId) => void api.watchPlayer(accountId, connectionId).catch(() => undefined),
      onPlayer: (player) => onPlayer(accountId, player),

      onDevicesChange: limitCalls(() => {
        void loadDevices(accountId);
        void loadPlayer(accountId);
      }, DEVICE_LIMIT),
    });

    connections.set(accountId, connection);
    change(accountId, {});
  };

  const disconnect = (accountId: string) => {
    connections.get(accountId)?.close();
    connections.delete(accountId);
    api.forgetToken(accountId);
    dispatcher.dispatch('SPOTIFY_ACCOUNT_REMOVE', { accountId });
  };

  const disconnectAll = () => [...connections.keys()].forEach(disconnect);

  const update = () => {
    const accounts = stores.account.getState().connections.filter(({ type }) => type === 'spotify');
    const ids = new Set(accounts.map(({ id }) => id));

    [...connections.keys()].filter((id) => !ids.has(id)).forEach(disconnect);
    [...ids].filter((id) => !connections.has(id)).forEach(connect);
  };

  dispatcher.subscribe('READY', update);
  dispatcher.subscribe('CONNECTIONS_LOADED', update);
  dispatcher.subscribe('LOGOUT', disconnectAll);

  return { disconnect, loadPremium };
};
