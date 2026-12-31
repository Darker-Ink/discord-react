import type { GuildBundle } from '@core/gateway/normalize';
import { keyById, omit, updateKey } from '@core/lib';
import type { Guild, Role } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GuildsState {
  guilds: Record<string, Guild>;

  /** Servers that are down. */
  unavailableIds: string[];
}

const updateGuild = ({ guilds }: GuildsState, id: string, update: (guild: Guild) => Guild) => ({
  guilds: updateKey(guilds, id, update),
});

const setRole = (state: GuildsState, { guild_id: guildId, role }: { guild_id: string; role: Role }) => {
  return updateGuild(state, guildId, (guild) => ({ ...guild, roles: { ...guild.roles, [role.id]: role } }));
};

export const createGuildsStore = createEventStore<GuildsState>({
  initialState: { guilds: {}, unavailableIds: [] },
  handlers: {
    READY: (_state, { guilds, unavailableGuildIds }) => ({
      guilds: keyById(guilds.map(({ guild }: GuildBundle) => guild)),
      unavailableIds: unavailableGuildIds,
    }),

    GUILD_CREATE: ({ guilds, unavailableIds }, { guild }) => ({
      guilds: { ...guilds, [guild.id]: guild },
      unavailableIds: unavailableIds.filter((id) => id !== guild.id),
    }),

    GUILD_UPDATE: (state, { id, ...properties }) => {
      return updateGuild(state, id, (guild) => {
        // Sent as arrays here, and they have their own events.
        const { roles, emojis, stickers } = guild;

        return { ...guild, ...properties, roles, emojis, stickers };
      });
    },

    GUILD_DELETE: ({ guilds, unavailableIds }, { id, unavailable }) => ({
      guilds: omit(guilds, id),
      unavailableIds: unavailable ? [...unavailableIds, id] : unavailableIds,
    }),

    GUILD_ROLE_CREATE: setRole,
    GUILD_ROLE_UPDATE: setRole,

    GUILD_ROLE_DELETE: (state, { guild_id: guildId, role_id: roleId }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, roles: omit(guild.roles, roleId) }));
    },

    GUILD_EMOJIS_UPDATE: (state, { guild_id: guildId, emojis }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, emojis }));
    },

    GUILD_STICKERS_UPDATE: (state, { guild_id: guildId, stickers }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, stickers }));
    },

    LOGOUT: () => ({ guilds: {}, unavailableIds: [] }),
  },
});
