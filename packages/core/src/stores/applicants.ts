import { compareSnowflakes, omit } from '@core/lib';
import type { JoinRequestPayload } from '@core/events';
import type { GuildJoinRequest, JoinRequestStatus } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ApplicantsState {
  /** What people wrote to join the servers that the user moderates, by id. */
  requests: Record<string, GuildJoinRequest>;

  /** The ids of the loaded ones, oldest first, by server and status. */
  lists: Record<string, string[]>;

  /** The lists that are loading. */
  loading: Record<string, true>;

  /** How many wait for an answer, by server. */
  pendingCounts: Record<string, number>;

  /** Every request of one person, by server and user. */
  byUser: Record<string, string[]>;

  ownUserId: string | null;
}

const EMPTY: ApplicantsState = {
  requests: {},
  lists: {},
  loading: {},
  pendingCounts: {},
  byUser: {},
  ownUserId: null,
};

const PENDING = 'SUBMITTED';

export const getApplicantListId = (guildId: string, status: JoinRequestStatus) => `${guildId}:${status}`;
export const getApplicantHistoryId = (guildId: string, userId: string) => `${guildId}:${userId}`;
export const getJoinRequestId = ({ join_request_id: requestId, id }: GuildJoinRequest) => requestId ?? id ?? '';

/** The waiting ones go by when they were sent, the others by when they were answered. */
export const getApplicantPosition = (request: GuildJoinRequest) => {
  return (request.application_status !== PENDING && request.actioned_at) || getJoinRequestId(request);
};

const addRequests = ({ requests, lists }: ApplicantsState, added: GuildJoinRequest[]) => {
  const addedIds = new Set(added.map(getJoinRequestId));

  const nextRequests = {
    ...requests,
    ...Object.fromEntries(added.map((request) => [getJoinRequestId(request), request])),
  };

  const nextLists = Object.fromEntries(
    Object.entries(lists).map(([listId, ids]) => [listId, ids.filter((id) => !addedIds.has(id))]),
  );

  for (const request of added) {
    (nextLists[getApplicantListId(request.guild_id, request.application_status)] ??= []).push(
      getJoinRequestId(request),
    );
  }

  for (const ids of Object.values(nextLists)) {
    ids.sort((a, b) =>
      compareSnowflakes(getApplicantPosition(nextRequests[a]!), getApplicantPosition(nextRequests[b]!)),
    );
  }

  return { requests: nextRequests, lists: nextLists };
};

/** Nothing is counted before the server said how many there are. */
const changeCount = (
  { pendingCounts }: ApplicantsState,
  guildId: string,
  before: JoinRequestStatus | undefined,
  after: JoinRequestStatus | undefined,
) => {
  const count = pendingCounts[guildId];
  const change = Number(after === PENDING) - Number(before === PENDING);

  return count === undefined || change === 0
    ? pendingCounts
    : { ...pendingCounts, [guildId]: Math.max(0, count + change) };
};

const handleUpdate = (state: ApplicantsState, { guild_id: guildId, request }: JoinRequestPayload) => {
  if (!request || request.user_id === state.ownUserId) {
    return state;
  }

  const known = state.requests[getJoinRequestId(request)];

  return {
    // Some updates leave out who it is.
    ...addRequests(state, [{ ...known, ...request, user: request.user ?? known?.user }]),
    pendingCounts: changeCount(state, guildId, known?.application_status, request.application_status),
  };
};

export const createApplicantsStore = createEventStore<ApplicantsState>({
  initialState: EMPTY,
  handlers: {
    READY: (_state, { user }) => ({ ...EMPTY, ownUserId: user.id }),

    APPLICANTS_LOADING: (state, { guildId, status }) => ({
      loading: { ...state.loading, [getApplicantListId(guildId, status)]: true },
    }),

    /** Without `requests` when it failed. */
    APPLICANTS_LOADED: (state, { guildId, status, requests, total }) => ({
      ...(requests && addRequests(state, requests)),
      loading: omit(state.loading, getApplicantListId(guildId, status)),
      pendingCounts:
        status === PENDING && total !== undefined ? { ...state.pendingCounts, [guildId]: total } : state.pendingCounts,
    }),

    APPLICANTS_RESET: (state, { guildId, status }) => ({
      lists: omit(state.lists, getApplicantListId(guildId, status)),
    }),

    APPLICANT_LOADED: (state, { request }) => addRequests(state, [request]),

    APPLICANT_HISTORY_LOADED: (state, { guildId, userId, requests }) => ({
      ...addRequests(state, requests),
      byUser: { ...state.byUser, [getApplicantHistoryId(guildId, userId)]: requests.map(getJoinRequestId) },
    }),

    GUILD_JOIN_REQUEST_CREATE: handleUpdate,
    GUILD_JOIN_REQUEST_UPDATE: handleUpdate,

    GUILD_JOIN_REQUEST_DELETE: (state, { id, guild_id: guildId }) => {
      const known = id ? state.requests[id] : undefined;

      if (!id || !known) {
        return state;
      }

      const listId = getApplicantListId(guildId, known.application_status);

      return {
        requests: omit(state.requests, id),
        lists: { ...state.lists, [listId]: (state.lists[listId] ?? []).filter((listed) => listed !== id) },
        pendingCounts: changeCount(state, guildId, known.application_status, undefined),
      };
    },

    LOGOUT: () => EMPTY,
  },
});
