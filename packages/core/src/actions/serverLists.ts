import type { Loadable, Path } from '@core/lib';
import { Routes } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { ServerLists } from '@core/stores';
import type { ActionContext } from './context';
import type { APIWebhook } from 'discord-api-types/v10';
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
      get: (guildId) => {
        const lists: { [Key in keyof ServerLists]: Record<string, Loadable<ServerLists[Key]>> } =
          stores.serverLists.getState();

        return lists[kind][guildId];
      },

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

    /** Only the ones in a channel. */
    loadChannelWebhooks: createLoader<APIWebhook[]>(context, {
      get: (channelId) => stores.serverLists.getState().channelWebhooks[channelId],
      set: (channelId, webhooks) => dispatcher.dispatch('CHANNEL_WEBHOOKS_CHANGE', { channelId, webhooks }),
      request: (channelId) => rest.get(Routes.channels.webhooks(channelId)),
      maxAge: 0,
    }),

    loadInvites: createListLoader('invites', Routes.guilds.invites),
  };

  // These say only that something changed.
  dispatcher.subscribe('WEBHOOKS_UPDATE', ({ guild_id: guildId, channel_id: channelId }) => {
    const { webhooks, channelWebhooks } = stores.serverLists.getState();

    if (webhooks[guildId]?.value) {
      void actions.loadWebhooks(guildId, { force: true });
    }

    if (channelWebhooks[channelId]?.value) {
      void actions.loadChannelWebhooks(channelId, { force: true });
    }
  });

  dispatcher.subscribe('GUILD_INTEGRATIONS_UPDATE', ({ guild_id: guildId }) => {
    if (stores.serverLists.getState().integrations[guildId]?.value) {
      void actions.loadIntegrations(guildId, { force: true });
    }
  });

  return actions;
};
