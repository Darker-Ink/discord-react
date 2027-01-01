import { MINUTE, Routes } from '@core/constants';
import type { GameServer } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

const MAX_AGE = 5 * MINUTE;

/** The games that run for a server. Setting one up takes boosts, which this client doesn't do. */
export const createGameServerActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  return {
    /**
     * For servers with `ClientGuildFeature.GameServers`. The events don't say how many people are playing, so its page
     * loads it again every 30 seconds with `force`.
     */
    load: createLoader<GameServer[]>(context, {
      get: (guildId) => stores.gameServers.getState().servers[guildId],
      set: (guildId, servers) => dispatcher.dispatch('GAME_SERVERS_CHANGE', { guildId, servers }),
      request: (guildId) => rest.get(Routes.gameServers.all(guildId)),
      maxAge: MAX_AGE,
    }),

    /** Starts one that's asleep. Every member can. */
    wake: async (guildId: string, serverId: string) => {
      const server = await rest.post<GameServer>(Routes.gameServers.wake(guildId, serverId));

      dispatcher.dispatch('GAME_SERVER_UPDATE', { guild_id: guildId, game_server: server });
    },
  };
};
