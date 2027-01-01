import type { APITemplate } from 'discord-api-types/v10';
import { toLoaded, type Loadable } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface GuildTemplatesState {
  /** By code. One that doesn't exist has an error. */
  templates: Record<string, Loadable<APITemplate>>;
}

export const createGuildTemplatesStore = createEventStore<GuildTemplatesState>({
  initialState: { templates: {} },
  handlers: {
    GUILD_TEMPLATE_CHANGE: ({ templates }, { code, template }) => ({ templates: { ...templates, [code]: template } }),

    GUILD_TEMPLATES_LOADED: ({ templates }, { templates: loaded }) => ({
      templates: { ...templates, ...Object.fromEntries(loaded.map((item) => [item.code, toLoaded(item)])) },
    }),

    GUILD_TEMPLATE_DELETED: ({ templates }, { code }) => {
      const { [code]: _removed, ...others } = templates;

      return { templates: others };
    },

    LOGOUT: () => ({ templates: {} }),
  },
});
