import type { APIUser } from 'discord-api-types/v10';
import type { RestrictedGuild } from '@core/events';
import { isEqual, keyById, omit, updateKey } from '@core/lib';
import type { Guild, Role } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GuildsState {
  /** The ones that went down stay in here. Their channels and members don't. */
  guilds: Record<string, Guild>;

  /** Servers that are down. Some of them aren't in `guilds`, if they were down from the start. */
  unavailableIds: string[];

  /** Servers of the user that aren't allowed where they are. */
  restricted: Record<string, RestrictedGuild>;

  /** Whose joining changes `joined_at`. */
  ownUserId: string | null;
}

const EMPTY: GuildsState = { guilds: {}, unavailableIds: [], restricted: {}, ownUserId: null };

const updateGuild = (state: GuildsState, id: string, update: (guild: Guild) => Guild) => {
  const guilds = updateKey(state.guilds, id, update);

  return guilds === state.guilds ? state : { guilds };
};

const setUnavailable = ({ unavailableIds }: GuildsState, id: string) => ({
  unavailableIds: unavailableIds.includes(id) ? unavailableIds : [...unavailableIds, id],
});

const setAvailable = ({ unavailableIds }: GuildsState, id: string) => ({
  unavailableIds: unavailableIds.includes(id) ? unavailableIds.filter((other) => other !== id) : unavailableIds,
});

const setRole = (state: GuildsState, { guild_id: guildId, role }: { guild_id: string; role: Role }) => {
  return updateGuild(state, guildId, (guild) => {
    return isEqual(guild.roles[role.id], role) ? guild : { ...guild, roles: { ...guild.roles, [role.id]: role } };
  });
};

/** Roles that didn't change stay the same objects. */
const mergeRoles = (known: Record<string, Role>, roles: Role[]) => {
  return keyById(roles.map((role) => (isEqual(known[role.id], role) ? known[role.id] : role)));
};

/** Who made something only comes when it's asked for. */
const keepAuthors = <Item extends { id: string | null; user?: APIUser }>(known: Item[], items: Item[]) => {
  const authors = new Map(known.map(({ id, user }) => [id, user]));

  return items.map((item) => {
    const user = item.user ?? authors.get(item.id);

    return user ? { ...item, user } : item;
  });
};

export const createGuildsStore = createEventStore<GuildsState>({
  initialState: EMPTY,
  handlers: {
    READY: (state, { guilds, unavailableGuildIds, restrictedGuilds, user }) => {
      const known = unavailableGuildIds.flatMap((id) => state.guilds[id] ?? []);

      return {
        guilds: keyById([...known, ...guilds.map(({ guild }) => guild)]),
        unavailableIds: unavailableGuildIds,
        restricted: keyById(restrictedGuilds),
        ownUserId: user.id,
      };
    },

    READY_SUPPLEMENTAL: (state, { unavailableGuildIds }) => {
      return unavailableGuildIds.reduce((updated, id) => ({ ...updated, ...setUnavailable(updated, id) }), state);
    },

    GUILD_CREATE: (state, { guild }) => ({
      guilds: { ...state.guilds, [guild.id]: guild },
      restricted: omit(state.restricted, guild.id),
      ...setAvailable(state, guild.id),
    }),

    GUILD_UPDATE: (state, { unavailable, ...update }) => {
      const updated = updateGuild(state, update.id, (guild) => {
        // Emojis and stickers have their own events, and come as something else here.
        const { emojis, stickers } = guild;
        const roles = update.roles ? mergeRoles(guild.roles, update.roles) : guild.roles;

        return { ...guild, ...update, joined_at: update.joined_at ?? guild.joined_at, roles, emojis, stickers };
      });

      return { ...updated, ...(unavailable ? setUnavailable : setAvailable)(state, update.id) };
    },

    GUILD_UNAVAILABLE: (state, { guildId }) => setUnavailable(state, guildId),

    GUILD_DELETE: (state, { id, name, icon, unavailable, geo_restricted: isRestricted }) => {
      if (isRestricted) {
        const guild = state.guilds[id];
        const restricted = { id, name: name ?? guild?.name, icon: icon ?? guild?.icon };

        return {
          guilds: omit(state.guilds, id),
          restricted: { ...state.restricted, [id]: restricted },
          ...setAvailable(state, id),
        };
      }

      return unavailable
        ? setUnavailable(state, id)
        : { guilds: omit(state.guilds, id), restricted: omit(state.restricted, id), ...setAvailable(state, id) };
    },

    /** The user stopped only looking around. */
    GUILD_MEMBER_ADD: (state, { guild_id: guildId, joined_at: joinedAt, user }) => {
      return user.id === state.ownUserId && joinedAt
        ? updateGuild(state, guildId, (guild) =>
            guild.joined_at === joinedAt ? guild : { ...guild, joined_at: joinedAt },
          )
        : state;
    },

    GUILD_ROLE_CREATE: setRole,
    GUILD_ROLE_UPDATE: setRole,

    GUILD_ROLE_DELETE: (state, { guild_id: guildId, role_id: roleId }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, roles: omit(guild.roles, roleId) }));
    },

    GUILD_EMOJIS_UPDATE: (state, { guild_id: guildId, emojis }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, emojis: keepAuthors(guild.emojis, emojis) }));
    },

    GUILD_STICKERS_UPDATE: (state, { guild_id: guildId, stickers }) => {
      return updateGuild(state, guildId, (guild) => ({ ...guild, stickers: keepAuthors(guild.stickers, stickers) }));
    },

    LOGOUT: () => EMPTY,
  },
});
