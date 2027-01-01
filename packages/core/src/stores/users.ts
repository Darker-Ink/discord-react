import { copyToChange, isEqual } from '@core/lib';
import type { PartialUser, SavedMessage, User } from '@core/types';
import { createEventStore } from './createEventStore';
import { getListMembers } from './listMembers';
import { getMessageUsers } from './messagePeople';

export interface UsersState {
  users: Record<string, User>;
}

const getMemberUsers = (members: { user?: User }[]) => members.map(({ user }) => user);

const isUser = (user: PartialUser): user is User => user.username !== undefined;

/**
 * Keeps the fields that a partial user doesn't have. Someone who didn't change stays the same object: users come with
 * every message, and what shows them would render again for each.
 */
const mergeUsers = (state: UsersState, incoming: Iterable<PartialUser | undefined>): UsersState => {
  let merged = state.users;
  let hasChanged = false;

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

    merged = hasChanged ? merged : copyToChange(merged);
    merged[user.id] = next;
    hasChanged = true;
  }

  return hasChanged ? { users: merged } : state;
};

/** Everyone the client has seen. */
const getSavedUsers = (saved: SavedMessage[]) =>
  saved.flatMap(({ message }) => (message ? getMessageUsers(message) : []));

export const createUsersStore = createEventStore<UsersState>({
  initialState: { users: {} },
  handlers: {
    READY: (_state, { users }) => mergeUsers({ users: {} }, users),
    READY_SUPPLEMENTAL: (state, { users }) => mergeUsers(state, users),
    USER_UPDATE: (state, user) => mergeUsers(state, [user]),
    PRESENCE_UPDATE: (state, { user }) => mergeUsers(state, [user]),
    RELATIONSHIP_ADD: (state, { user }) => mergeUsers(state, [user]),
    GAME_RELATIONSHIP_ADD: (state, { user }) => mergeUsers(state, [user]),
    FRIEND_SUGGESTION_CREATE: (state, { suggested_user: user }) => mergeUsers(state, [user]),

    FRIEND_SUGGESTIONS_LOADED: (state, { suggestions }) => {
      return mergeUsers(
        state,
        suggestions.map(({ suggested_user: user }) => user),
      );
    },

    GUILD_CREATE: (state, { users }) => mergeUsers(state, users),
    GUILD_MEMBER_ADD: (state, { user }) => mergeUsers(state, [user]),
    GUILD_MEMBER_UPDATE: (state, { user }) => mergeUsers(state, [user]),

    GUILD_MEMBERS_CHUNK: (state, { members }) => mergeUsers(state, getMemberUsers(members)),
    MEMBERS_LOADED: (state, { members }) => mergeUsers(state, getMemberUsers(members)),
    GUILD_MEMBER_LIST_UPDATE: (state, { ops }) => mergeUsers(state, getMemberUsers(getListMembers(ops))),

    THREAD_MEMBER_LIST_UPDATE: (state, { members }) => {
      return mergeUsers(
        state,
        members.map(({ member }) => member?.user),
      );
    },

    THREAD_MEMBERS_UPDATE: (state, { added_members: added = [] }) => {
      return mergeUsers(
        state,
        added.map(({ member }) => member?.user),
      );
    },

    CHANNEL_CREATE: (state, { recipients = [] }) => mergeUsers(state, recipients),
    CHANNEL_RECIPIENT_ADD: (state, { user }) => mergeUsers(state, [user]),
    TYPING_START: (state, { member }) => mergeUsers(state, [member?.user]),

    MESSAGE_CREATE: (state, message) => mergeUsers(state, getMessageUsers(message)),
    MESSAGES_LOADED: (state, { messages }) => mergeUsers(state, messages.flatMap(getMessageUsers)),
    SEARCH_LOADED: (state, { page }) => mergeUsers(state, page.messages.flatMap(getMessageUsers)),
    LAST_MESSAGES: (state, { messages }) => mergeUsers(state, messages.flatMap(getMessageUsers)),

    MENTIONS_CHANGE: (state, { messages = [] }) => mergeUsers(state, messages.flatMap(getMessageUsers)),
    SAVED_MESSAGES_LOADED: (state, { reminders }) => mergeUsers(state, getSavedUsers(reminders)),
    BOOKMARKS_CHANGE: (state, { loaded = [] }) => mergeUsers(state, getSavedUsers(loaded)),
    SAVED_MESSAGE_CREATE: (state, saved) => mergeUsers(state, getSavedUsers([saved])),

    MESSAGE_PREVIEWS_LOADED: (state, { first = {}, latest = {} }) => {
      const messages = [...Object.values(first), ...Object.values(latest)].filter((message) => message !== null);

      return mergeUsers(state, messages.flatMap(getMessageUsers));
    },

    REACTORS_LOADED: (state, { users }) => mergeUsers(state, users),

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: voiceStates }) => {
      return mergeUsers(
        state,
        voiceStates.map(({ member }) => member?.user),
      );
    },

    EMBEDDED_ACTIVITY_UPDATE_V2: (state, { participants }) => {
      return mergeUsers(
        state,
        participants.map(({ member }) => member?.user),
      );
    },

    PASSIVE_UPDATE_V2: (state, { updated_members: members = [] }) => mergeUsers(state, getMemberUsers(members)),

    LOGOUT: () => ({ users: {} }),
  },
});
