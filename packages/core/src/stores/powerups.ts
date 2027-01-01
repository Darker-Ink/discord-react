import { omit, updateLoaded, type Loadable } from '@core/lib';
import type { GuildEntitlement, Powerup } from '@core/types';
import { createEventStore } from './createEventStore';

export interface PowerupsState {
  /** What a server can get for boosts, by its id. */
  catalog: Record<string, Loadable<Powerup[]>>;

  /** What it has for them. */
  entitlements: Record<string, Loadable<GuildEntitlement[]>>;
}

const EMPTY: PowerupsState = { catalog: {}, entitlements: {} };

export const createPowerupsStore = createEventStore<PowerupsState>({
  initialState: EMPTY,
  handlers: {
    POWERUP_CATALOG_CHANGE: ({ catalog }, { guildId, powerups }) => ({ catalog: { ...catalog, [guildId]: powerups } }),

    GUILD_ENTITLEMENTS_CHANGE: (state, { guildId, entitlements }) => ({
      entitlements: { ...state.entitlements, [guildId]: entitlements },
    }),

    GUILD_POWERUP_ENTITLEMENTS_CREATE: (state, { guild_id: guildId, entitlements }) => ({
      entitlements: updateLoaded(state.entitlements, guildId, (list) => [
        ...list.filter(({ id }) => !entitlements.some((added) => added.id === id)),
        ...entitlements,
      ]),
    }),

    GUILD_POWERUP_ENTITLEMENTS_DELETE: (state, { guild_id: guildId, entitlements }) => ({
      entitlements: updateLoaded(state.entitlements, guildId, (list) => {
        return list.filter(({ id }) => !entitlements.some((removed) => removed.id === id));
      }),
    }),

    GUILD_DELETE: (state, { id, unavailable }) => {
      return unavailable ? state : { catalog: omit(state.catalog, id), entitlements: omit(state.entitlements, id) };
    },

    LOGOUT: () => EMPTY,
  },
});
