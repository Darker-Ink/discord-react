import { omit, updateKey } from '@core/lib';
import type { Guild } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MemberCount {
  total: number;

  /** Missing until Discord said it. */
  online?: number;
}

export interface MemberCountsState {
  /** By server id. */
  guilds: Record<string, MemberCount>;

  /** By channel id, for channels it was asked for. */
  channels: Record<string, MemberCount>;

  /** Server id, then role id, for servers it was loaded for. */
  roles: Record<string, Record<string, number>>;
}

const EMPTY: MemberCountsState = { guilds: {}, channels: {}, roles: {} };

const toCount = ({ id, member_count: total }: Guild) => [id, { total }] as const;

export const createMemberCountsStore = createEventStore<MemberCountsState>({
  initialState: EMPTY,
  handlers: {
    READY: (_state, { guilds }) => ({ guilds: Object.fromEntries(guilds.map(({ guild }) => toCount(guild))) }),
    GUILD_CREATE: ({ guilds }, { guild }) => ({ guilds: { ...guilds, ...Object.fromEntries([toCount(guild)]) } }),
    GUILD_DELETE: ({ guilds, roles }, { id }) => ({ guilds: omit(guilds, id), roles: omit(roles, id) }),

    GUILD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, member_count: total, online_count: online }) => {
      const known = state.guilds[guildId];

      return total === undefined || (known?.total === total && known.online === online)
        ? state
        : { guilds: { ...state.guilds, [guildId]: { total, online } } };
    },

    CHANNEL_MEMBER_COUNT_UPDATE: (state, { channel_id: channelId, member_count: total, presence_count: online }) => {
      return total === null
        ? state
        : { channels: { ...state.channels, [channelId]: { total, online: online ?? undefined } } };
    },

    ROLE_MEMBER_COUNTS_LOADED: ({ roles }, { guildId, counts }) => ({ roles: { ...roles, [guildId]: counts } }),

    ROLE_MEMBERS_CHANGED: ({ roles }, { guildId, changes }) => ({
      roles: updateKey(roles, guildId, (counts) => ({
        ...counts,
        ...Object.fromEntries(
          Object.entries(changes)
            .filter(([roleId]) => roleId in counts)
            .map(([roleId, change]) => [roleId, Math.max((counts[roleId] ?? 0) + change, 0)]),
        ),
      })),
    }),

    GUILD_ROLE_CREATE: ({ roles }, { guild_id: guildId, role }) => ({
      roles: updateKey(roles, guildId, (counts) => ({ ...counts, [role.id]: 0 })),
    }),

    GUILD_ROLE_DELETE: ({ roles }, { guild_id: guildId, role_id: roleId }) => ({
      roles: updateKey(roles, guildId, (counts) => omit(counts, roleId)),
    }),

    LOGOUT: () => EMPTY,
  },
});
