import type { ActionContext } from '@core/actions/context';
import { createLoader } from '@core/actions/createLoader';
import { Routes, ServerHubStatus } from '@core/constants';
import { APIError } from '@core/rest';
import type { CatalogWidget, ServerHub, ServerHubSettings } from '@core/types';
import { createHubEditor } from './createHubEditor';
import { createWidgetLoader } from './createWidgetLoader';

const createNewHub = (guildId: string): ServerHub => ({
  guild_id: guildId,
  header: { custom_banner_hash: null },
  widgets: [],
  isNew: true,
});

/** The page with widgets that a server can have, see `isHubVisible`. */
export const createServerHubActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const loadCatalog = createLoader<CatalogWidget[]>(context, {
    get: (guildId) => stores.serverHubs.getState().catalogs[guildId],
    set: (guildId, catalog) => dispatcher.dispatch('SERVER_HUB_CATALOG_CHANGE', { guildId, catalog }),

    request: async (guildId) => {
      const { widgets } = await rest.get<{ widgets: CatalogWidget[] }>(Routes.serverHubs.catalog(guildId));

      return widgets;
    },
  });

  return {
    /** Nobody says when it changes, so its page loads it with `force` when it's opened. */
    load: createLoader<ServerHub>(context, {
      get: (guildId) => stores.serverHubs.getState().hubs[guildId],
      set: (guildId, hub) => dispatcher.dispatch('SERVER_HUB_CHANGE', { guildId, hub }),

      request: async (guildId) => {
        try {
          return await rest.get<ServerHub>(Routes.serverHubs.root(guildId));
        } catch (error) {
          if (error instanceof APIError && error.status === 404) {
            return createNewHub(guildId);
          }

          throw error;
        }
      },
    }),

    loadWidgets: createWidgetLoader(context),

    /** For people who can manage the server. Prices and locks in it can change, so load it again before showing it. */
    loadCatalog,

    ...createHubEditor(context, loadCatalog),

    /** The change arrives with a `GUILD_UPDATE`. Once it's turned off, it isn't published anymore either. */
    updateSettings: (guildId: string, changes: Partial<ServerHubSettings>) => {
      return rest.patch<ServerHubSettings>(Routes.serverHubs.settings(guildId), {
        body: { ...changes, ...(changes.enabled === false && { publish_status: ServerHubStatus.Draft }) },
      });
    },
  };
};
