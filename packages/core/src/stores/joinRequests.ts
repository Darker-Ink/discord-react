import { keyById, omit } from '@core/lib';
import type { JoinRequestPayload } from '@core/events';
import type { GuildJoinRequest, GuildSummary } from '@core/types';
import { createEventStore } from './createEventStore';

export interface JoinRequestsState {
  /** The user's own requests to join servers, by server id. Accepted ones are gone once the user saw that. */
  requests: Record<string, GuildJoinRequest>;

  /** The servers of the requests, as far as they're known. */
  guilds: Record<string, GuildSummary>;

  ownUserId: string | null;
}

const EMPTY: JoinRequestsState = { requests: {}, guilds: {}, ownUserId: null };

const isDone = ({ application_status: status, last_seen: lastSeen }: GuildJoinRequest) => {
  return status === 'APPROVED' && Boolean(lastSeen);
};

const setRequest = (state: JoinRequestsState, guildId: string, request: GuildJoinRequest | null) => ({
  requests: request && !isDone(request) ? { ...state.requests, [guildId]: request } : omit(state.requests, guildId),
});

/** Moderators get these about everyone. */
const handleUpdate = (state: JoinRequestsState, { guild_id: guildId, request }: JoinRequestPayload) => {
  return request && request.user_id === state.ownUserId ? setRequest(state, guildId, request) : state;
};

const addGuild = (state: JoinRequestsState, guild: GuildSummary | null | undefined) => ({
  guilds: guild ? { ...state.guilds, [guild.id]: guild } : state.guilds,
});

export const createJoinRequestsStore = createEventStore<JoinRequestsState>({
  initialState: EMPTY,
  handlers: {
    READY: (_state, { user, guildJoinRequests }) => ({
      requests: Object.fromEntries(guildJoinRequests.map((request) => [request.guild_id, request])),
      guilds: {},
      ownUserId: user.id,
    }),

    JOIN_REQUEST_CHANGE: (state, { guildId, request }) => setRequest(state, guildId, request),

    JOIN_REQUEST_GUILDS_LOADED: (state, { guilds }) => ({ guilds: { ...state.guilds, ...keyById(guilds) } }),

    GUILD_JOIN_REQUEST_CREATE: handleUpdate,
    GUILD_JOIN_REQUEST_UPDATE: handleUpdate,

    GUILD_JOIN_REQUEST_DELETE: (state, { guild_id: guildId, user_id: userId }) => {
      return userId === state.ownUserId ? setRequest(state, guildId, null) : state;
    },

    MEMBER_VERIFICATION_CHANGE: (state, { form }) => addGuild(state, form.value?.guild),

    INVITE_ACCEPTED: (state, { invite: { guild, join_request: request } }) => {
      return guild && request ? { ...setRequest(state, guild.id, request), ...addGuild(state, guild) } : state;
    },

    GUILD_DELETE: (state, { id, unavailable }) => (unavailable ? state : setRequest(state, id, null)),
    LOGOUT: () => EMPTY,
  },
});
