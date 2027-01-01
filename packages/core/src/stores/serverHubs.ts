import { omit, toLoaded, type Loadable } from '@core/lib';
import type { CatalogWidget, ServerHub, ServerHubDraft, WidgetData } from '@core/types';
import { createEventStore } from './createEventStore';

/** Each by server id. */
export interface ServerHubsState {
  hubs: Record<string, Loadable<ServerHub>>;

  /** The widgets that can be added. */
  catalogs: Record<string, Loadable<CatalogWidget[]>>;

  /** What the widgets show, by widget id. */
  data: Record<string, Record<string, Loadable<WidgetData>>>;

  /** For servers whose hub the user is editing. */
  drafts: Record<string, ServerHubDraft>;
}

const EMPTY: ServerHubsState = { hubs: {}, catalogs: {}, data: {}, drafts: {} };

/** Without the widgets that aren't in the hub anymore. */
const keepShown = (data: Record<string, Loadable<WidgetData>> = {}, hub: ServerHub | undefined) => {
  const shown = new Set(hub?.widgets.map(({ id }) => id));
  const removed = Object.keys(data).filter((id) => !shown.has(id));

  return removed.length > 0 ? omit(data, ...removed) : data;
};

export const createServerHubsStore = createEventStore<ServerHubsState>({
  initialState: EMPTY,
  handlers: {
    SERVER_HUB_CHANGE: ({ hubs, data }, { guildId, hub }) => ({
      hubs: { ...hubs, [guildId]: hub },
      data: { ...data, [guildId]: keepShown(data[guildId], hub.value) },
    }),

    SERVER_HUB_SAVED: ({ hubs, data, drafts }, { guildId, hub }) => ({
      hubs: { ...hubs, [guildId]: toLoaded(hub) },
      data: omit(data, guildId),
      drafts: omit(drafts, guildId),
    }),

    SERVER_HUB_CATALOG_CHANGE: ({ catalogs }, { guildId, catalog }) => ({
      catalogs: { ...catalogs, [guildId]: catalog },
    }),

    SERVER_HUB_DATA_CHANGE: ({ hubs, data }, { guildId, data: changed }) => ({
      data: { ...data, [guildId]: keepShown({ ...data[guildId], ...changed }, hubs[guildId]?.value) },
    }),

    SERVER_HUB_DRAFT_CHANGE: ({ drafts }, { guildId, draft }) => ({
      drafts: draft ? { ...drafts, [guildId]: draft } : omit(drafts, guildId),
    }),

    GUILD_DELETE: (state, { id, unavailable }) => {
      return unavailable
        ? state
        : {
            hubs: omit(state.hubs, id),
            catalogs: omit(state.catalogs, id),
            data: omit(state.data, id),
            drafts: omit(state.drafts, id),
          };
    },

    LOGOUT: () => EMPTY,
  },
});
