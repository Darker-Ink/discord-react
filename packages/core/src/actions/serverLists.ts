import type { Path } from '@core/lib';
import { Routes } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { ServerLists } from '@core/stores';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** Loads the lists of the server settings, and loads them again when someone else changes them. */
export const createServerListActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const createListLoader = <Kind extends keyof ServerLists>(
    kind: Kind,
    getPath: (guildId: string) => Path,
    query?: Record<string, boolean>,
  ) => {
    return createLoader<ServerLists[Kind]>(context, {
      get: (guildId) => stores.serverLists.getState()[kind][guildId],

      set: (guildId, list) => {
        dispatcher.dispatch('SERVER_LIST_CHANGE', { kind, guildId, list } as AppEvents['SERVER_LIST_CHANGE']);
      },

      request: (guildId) => rest.get(getPath(guildId), { query }),
      maxAge: 0,
    });
  };

  const actions = {
    loadIntegrations: createListLoader('integrations', Routes.guilds.integrations, {
      include_applications: true,
      include_role_connections_metadata: true,
    }),

    /** Every webhook of the server. They know which channel they're in. */
    loadWebhooks: createListLoader('webhooks', Routes.guilds.webhooks),

    loadInvites: createListLoader('invites', Routes.guilds.invites),
  };

  // These say only that something changed.
  dispatcher.subscribe('WEBHOOKS_UPDATE', ({ guild_id: guildId }) => {
    if (stores.serverLists.getState().webhooks[guildId]?.value) {
      void actions.loadWebhooks(guildId, { force: true });
    }
  });

  dispatcher.subscribe('GUILD_INTEGRATIONS_UPDATE', ({ guild_id: guildId }) => {
    if (stores.serverLists.getState().integrations[guildId]?.value) {
      void actions.loadIntegrations(guildId, { force: true });
    }
  });

  return actions;
};
