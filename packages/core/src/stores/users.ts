import { isEqual } from '@core/lib';
import type { PartialUser, User } from '@core/types';
import { createEventStore } from './createEventStore';
import { getListMembers } from './listMembers';

export interface UsersState {
  users: Record<string, User>;
}

const isUser = (user: PartialUser): user is User => user.username !== undefined;

/**
 * Keeps the fields that a partial user doesn't have. Someone who didn't change stays the same object: users come with
 * every message, and what shows them would render again for each.
 */
const mergeUsers = (state: UsersState, incoming: Iterable<PartialUser | undefined>): UsersState => {
  let merged = state.users;

  for (const user of incoming) {
    if (!user) {
      continue;
    }

    const known = merged[user.id];

    if (!known && !isUser(user)) {
      continue;
    }

    const next = { ...known, ...user } as User;

    if (isEqual(known, next)) {
      continue;
    }

    if (merged === state.users) {
      merged = { ...merged };
    }

    merged[user.id] = next;
  }

  return merged === state.users ? state : { users: merged };
};

/** Everyone the client has seen. */
export const createUsersStore = createEventStore<UsersState>({
  initialState: { users: {} },
  handlers: {
    READY: (_state, { users }) => mergeUsers({ users: {} }, users),
    READY_SUPPLEMENTAL: (state, { users }) => mergeUsers(state, users),
    USER_UPDATE: (state, user) => mergeUsers(state, [user]),
    PRESENCE_UPDATE: (state, { user }) => mergeUsers(state, [user]),
    RELATIONSHIP_ADD: (state, { user }) => mergeUsers(state, [user]),

    GUILD_CREATE: (state, { users }) => mergeUsers(state, users),
    GUILD_MEMBER_ADD: (state, { user }) => mergeUsers(state, [user]),
    GUILD_MEMBER_UPDATE: (state, { user }) => mergeUsers(state, [user]),

    GUILD_MEMBERS_CHUNK: (state, { members }) => {
      return mergeUsers(
        state,
        members.map(({ user }) => user),
      );
    },

    GUILD_MEMBER_LIST_UPDATE: (state, { ops }) => {
      return mergeUsers(
        state,
        getListMembers(ops).map(({ user }) => user),
      );
    },

    CHANNEL_CREATE: (state, { recipients = [] }) => mergeUsers(state, recipients),
    CHANNEL_RECIPIENT_ADD: (state, { user }) => mergeUsers(state, [user]),
    TYPING_START: (state, { member }) => mergeUsers(state, [member?.user]),

    MESSAGE_CREATE: (state, { author, mentions, webhook_id: webhookId }) => {
      return mergeUsers(state, webhookId ? mentions : [author, ...mentions]);
    },

    REACTORS_LOADED: (state, { users }) => mergeUsers(state, users),

    MESSAGES_LOADED: (state, { messages }) => {
      return mergeUsers(
        state,
        messages.flatMap(({ author, mentions, webhook_id: webhookId }) =>
          webhookId ? mentions : [author, ...mentions],
        ),
      );
    },

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: voiceStates }) => {
      return mergeUsers(
        state,
        voiceStates.map(({ member }) => member?.user),
      );
    },

    PASSIVE_UPDATE_V2: (state, { updated_members: members = [] }) => {
      return mergeUsers(
        state,
        members.map(({ user }) => user),
      );
    },

    LOGOUT: () => ({ users: {} }),
  },
});
