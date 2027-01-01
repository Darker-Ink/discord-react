import { MINUTE, Routes } from '@core/constants';
import type { LinkedGameOrganization } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

const MAX_AGE = 5 * MINUTE;

export const createGameOrganizationActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  return {
    /** The guild or clan of a game that a server is linked to. For servers with `linked_game_organization`. */
    load: createLoader<LinkedGameOrganization>(context, {
      get: (guildId) => stores.gameOrganizations.getState().organizations[guildId],
      set: (guildId, organization) => dispatcher.dispatch('GAME_ORGANIZATION_CHANGE', { guildId, organization }),
      request: (guildId) => rest.get(Routes.guilds.gameOrganization(guildId)),
      maxAge: MAX_AGE,
    }),
  };
};
