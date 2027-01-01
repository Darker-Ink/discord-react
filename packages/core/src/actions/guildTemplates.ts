import type { APIGuild, APITemplate } from 'discord-api-types/v10';
import { MINUTE, Routes } from '@core/constants';
import { toLoaded } from '@core/lib';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

export interface TemplateDetails {
  name: string;
  description?: string;
}

/** Templates that new servers are made from. */
export const createGuildTemplateActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  /** Keeps what a request answers. */
  const keep = async (request: Promise<APITemplate>) => {
    const template = await request;

    dispatcher.dispatch('GUILD_TEMPLATE_CHANGE', { code: template.code, template: toLoaded(template) });

    return template;
  };

  return {
    load: createLoader<APITemplate>(context, {
      get: (code) => stores.guildTemplates.getState().templates[code],
      set: (code, template) => dispatcher.dispatch('GUILD_TEMPLATE_CHANGE', { code, template }),
      request: (code) => rest.get(Routes.templates.root(code)),
      maxAge: MINUTE,
    }),

    /** Makes a server. It arrives with a `GUILD_CREATE` event. `icon` is a data URI. */
    use: (code: string, { name, icon = null }: { name: string; icon?: string | null }) => {
      return rest.post<APIGuild>(Routes.templates.root(code), { body: { name, icon } });
    },

    loadForGuild: async (guildId: string) => {
      const templates = await rest.get<APITemplate[]>(Routes.guilds.templates(guildId));

      dispatcher.dispatch('GUILD_TEMPLATES_LOADED', { templates });

      return templates;
    },

    create: (guildId: string, details: TemplateDetails) => {
      return keep(rest.post(Routes.guilds.templates(guildId), { body: details }));
    },

    update: (guildId: string, code: string, details: TemplateDetails) => {
      return keep(rest.patch(Routes.guilds.template(guildId, code), { body: details }));
    },

    /** Brings the template up to what the server looks like now. */
    sync: (guildId: string, code: string) => keep(rest.put(Routes.guilds.template(guildId, code))),

    delete: async (guildId: string, code: string) => {
      await rest.delete(Routes.guilds.template(guildId, code));
      dispatcher.dispatch('GUILD_TEMPLATE_DELETED', { code });
    },
  };
};
