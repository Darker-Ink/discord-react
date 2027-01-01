import type { ActionContext } from '@core/actions/context';
import type { Load } from '@core/actions/createLoader';
import { Routes } from '@core/constants';
import {
  arrangeHubWidgets,
  createStarterWidgets,
  createHubWidget,
  insertHubWidget,
  moveHubWidget,
  removeHubWidget,
  toHubBody,
} from '@core/serverHubs';
import type { WidgetTarget } from '@core/serverHubs';
import type { CatalogWidget, ServerHub, ServerHubContent, WidgetConfig } from '@core/types';

/** Changes the draft of a hub. Nothing of it reaches Discord before it's saved. */
export const createHubEditor = ({ rest, dispatcher, stores }: ActionContext, loadCatalog: Load<CatalogWidget[]>) => {
  const getDraft = (guildId: string) => stores.serverHubs.getState().drafts[guildId];

  const edit = (guildId: string, update: (content: ServerHubContent) => Partial<ServerHubContent>) => {
    const draft = getDraft(guildId);

    if (draft && !draft.isSaving) {
      const current = { ...draft.current, ...update(draft.current) };

      dispatcher.dispatch('SERVER_HUB_DRAFT_CHANGE', { guildId, draft: { ...draft, current } });
    }
  };

  return {
    /** The hub has to be loaded. One that's new gets a few widgets to start with. */
    startEditing: async (guildId: string) => {
      const getHub = () => stores.serverHubs.getState().hubs[guildId]?.value;
      const starters = getHub()?.isNew ? createStarterWidgets((await loadCatalog(guildId)) ?? []) : [];
      const hub = getHub();

      if (!hub || getDraft(guildId)) {
        return;
      }

      const initial = { widgets: arrangeHubWidgets(hub.widgets) };
      const current = { widgets: arrangeHubWidgets([...hub.widgets, ...starters]) };

      dispatcher.dispatch('SERVER_HUB_DRAFT_CHANGE', { guildId, draft: { initial, current, isSaving: false } });
    },

    /** Throws the draft away. */
    stopEditing: (guildId: string) => dispatcher.dispatch('SERVER_HUB_DRAFT_CHANGE', { guildId, draft: null }),

    /** A data URI, or null for none. */
    setBanner: (guildId: string, banner: string | null) => edit(guildId, () => ({ banner })),

    addWidget: (guildId: string, kind: CatalogWidget, target?: WidgetTarget) => {
      edit(guildId, ({ widgets }) => ({ widgets: insertHubWidget(widgets, createHubWidget(kind), target) }));
    },

    moveWidget: (guildId: string, widgetId: string, target: WidgetTarget) => {
      edit(guildId, ({ widgets }) => ({ widgets: moveHubWidget(widgets, widgetId, target) }));
    },

    removeWidget: (guildId: string, widgetId: string) => {
      edit(guildId, ({ widgets }) => ({ widgets: removeHubWidget(widgets, widgetId) }));
    },

    updateWidget: (guildId: string, widgetId: string, config: WidgetConfig) => {
      edit(guildId, ({ widgets }) => ({
        widgets: widgets.map((widget) => (widget.id === widgetId ? { ...widget, config } : widget)),
      }));
    },

    /** Whether it worked. When not, the error is in the draft. */
    save: async (guildId: string) => {
      const draft = getDraft(guildId);

      if (!draft || draft.isSaving) {
        return false;
      }

      const saving = { ...draft, isSaving: true, error: undefined };

      dispatcher.dispatch('SERVER_HUB_DRAFT_CHANGE', { guildId, draft: saving });

      try {
        const hub = await rest.put<ServerHub>(Routes.serverHubs.root(guildId), { body: toHubBody(draft.current) });

        if (getDraft(guildId) === saving) {
          dispatcher.dispatch('SERVER_HUB_SAVED', { guildId, hub });
        }

        return true;
      } catch (error) {
        if (getDraft(guildId) === saving) {
          dispatcher.dispatch('SERVER_HUB_DRAFT_CHANGE', { guildId, draft: { ...draft, error } });
        }

        return false;
      }
    },
  };
};
