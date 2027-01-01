import { omit, type Loadable } from '@core/lib';
import type { GuildProperties, LinkedGameOrganization } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GameOrganizationsState {
  /** By server id. */
  organizations: Record<string, Loadable<LinkedGameOrganization>>;
}

const isStillLinked = (known: LinkedGameOrganization, { linked_game_organization: link }: GuildProperties) => {
  const { application_id: applicationId, game_organization_id: id } = known.game_organization;

  return link?.application_id === applicationId && link.game_organization_id === id;
};

export const createGameOrganizationsStore = createEventStore<GameOrganizationsState>({
  initialState: { organizations: {} },
  handlers: {
    GAME_ORGANIZATION_CHANGE: ({ organizations }, { guildId, organization }) => ({
      organizations: { ...organizations, [guildId]: organization },
    }),

    GUILD_UPDATE: (state, guild) => {
      const known = state.organizations[guild.id]?.value;

      return known && !isStillLinked(known, guild) ? { organizations: omit(state.organizations, guild.id) } : state;
    },

    GUILD_DELETE: (state, { id }) => ({ organizations: omit(state.organizations, id) }),
    LOGOUT: () => ({ organizations: {} }),
  },
});
