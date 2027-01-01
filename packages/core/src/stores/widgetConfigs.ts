import type { APIApplication } from 'discord-api-types/v10';
import { keyById, toLoaded, type Loadable } from '@core/lib';
import type { ApplicationWidgetConfig } from '@core/types';
import { createEventStore } from './createEventStore';

export interface WidgetConfigsState {
  /** How the widgets of apps look, by the app's id. The first one of an app is what's shown. */
  configs: Record<string, Loadable<ApplicationWidgetConfig[]>>;

  /** The apps whose widgets everyone can add. */
  featured: Loadable<string[]>;

  /** The names and icons of apps, by id. Load them with `applications.ensure`. */
  applications: Record<string, APIApplication>;
}

const EMPTY: WidgetConfigsState = { configs: {}, featured: { isLoading: false }, applications: {} };

/** An app can have more than the one that's featured, and those stay. */
const addConfigs = (known: ApplicationWidgetConfig[] = [], added: ApplicationWidgetConfig[]) => {
  const ids = new Set(added.map(({ config_id: id }) => id));

  return [...known.filter(({ config_id: id }) => !ids.has(id)), ...added];
};

export const createWidgetConfigsStore = createEventStore<WidgetConfigsState>({
  initialState: EMPTY,
  handlers: {
    WIDGET_CONFIGS_CHANGE: ({ configs }, { applicationId, configs: changed }) => ({
      configs: { ...configs, [applicationId]: changed },
    }),

    FEATURED_WIDGETS_CHANGE: ({ configs }, { featured, configs: added = {} }) => ({
      featured,

      configs: {
        ...configs,
        ...Object.fromEntries(
          Object.entries(added).map(([id, list]) => [id, toLoaded(addConfigs(configs[id]?.value, list))]),
        ),
      },
    }),

    WIDGET_APPLICATIONS_LOADED: ({ applications }, { applications: added }) => ({
      applications: { ...applications, ...keyById(added) },
    }),

    LOGOUT: () => EMPTY,
  },
});
