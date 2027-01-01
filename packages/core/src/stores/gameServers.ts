import { omit, updateLoaded, type Loadable } from '@core/lib';
import type { GameServer } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GameServersState {
  /** By the id of the Discord server, for those it was loaded for. */
  servers: Record<string, Loadable<GameServer[]>>;
}

interface GameServerPayload {
  guild_id?: string | null;
  game_server: GameServer;
}

/** Those without a Discord server are for the person who pays for them. */
const setServer = ({ servers }: GameServersState, { guild_id: guildId, game_server: server }: GameServerPayload) => ({
  servers: guildId
    ? updateLoaded(servers, guildId, (list) => {
        return list.some(({ id }) => id === server.id)
          ? list.map((other) => (other.id === server.id ? server : other))
          : [...list, server];
      })
    : servers,
});

export const createGameServersStore = createEventStore<GameServersState>({
  initialState: { servers: {} },
  handlers: {
    GAME_SERVERS_CHANGE: ({ servers }, { guildId, servers: list }) => ({ servers: { ...servers, [guildId]: list } }),

    GAME_SERVER_CREATE: setServer,
    GAME_SERVER_UPDATE: setServer,

    GAME_SERVER_DELETE: ({ servers }, { guild_id: guildId, game_server_id: serverId }) => ({
      servers: guildId ? updateLoaded(servers, guildId, (list) => list.filter(({ id }) => id !== serverId)) : servers,
    }),

    GUILD_DELETE: (state, { id, unavailable }) => (unavailable ? state : { servers: omit(state.servers, id) }),
    LOGOUT: () => ({ servers: {} }),
  },
});
