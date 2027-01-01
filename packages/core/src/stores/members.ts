import { toMember, type RawMember } from '@core/gateway/normalize';
import { copyToChange, isEqual, omit, updateKey } from '@core/lib';
import type { Member } from '@core/types';
import { createEventStore } from './createEventStore';
import { getListMembers, type ListMember } from './listMembers';
import { getMessageMembers } from './messagePeople';

type MembersByUser = Record<string, Member>;

export interface MembersState {
  /** Server id, then user id. Only the members the client needed so far. */
  members: Record<string, MembersByUser>;
}

/**
 * Keeps the fields that an update doesn't have. Members who didn't change stay the same objects, because they come with
 * every message.
 */
const mergeMembers = (known: MembersByUser = {}, incoming: RawMember[]) => {
  let merged = known;
  let hasChanged = false;

  for (const raw of incoming) {
    const member = toMember(raw);
    const previous = merged[member.user_id];
    const next = { ...previous, ...member };

    if (isEqual(previous, next)) {
      continue;
    }

    merged = hasChanged ? merged : copyToChange(merged);
    merged[member.user_id] = next;
    hasChanged = true;
  }

  return merged;
};

const updateGuild = (state: MembersState, guildId: string, update: (members: MembersByUser) => MembersByUser) => {
  const known = state.members[guildId] ?? {};
  const next = update(known);

  return next === known ? state : { members: { ...state.members, [guildId]: next } };
};

const add = (state: MembersState, guildId: string | undefined, incoming: RawMember[]) => {
  return guildId && incoming.length > 0 ? updateGuild(state, guildId, (known) => mergeMembers(known, incoming)) : state;
};

const remove = (state: MembersState, guildId: string, userIds: string[]) => {
  return updateGuild(state, guildId, (members) => {
    return userIds.some((id) => id in members) ? omit(members, ...userIds) : members;
  });
};

/** The presence goes to its own store. */
const withoutPresence = ({ presence: _presence, ...member }: ListMember): RawMember => member;

const removeRole = (members: MembersByUser, roleId: string) => {
  const changed = Object.values(members)
    .filter(({ roles }) => roles.includes(roleId))
    .map((member) => ({ ...member, roles: member.roles.filter((id) => id !== roleId) }));

  return mergeMembers(members, changed);
};

export const createMembersStore = createEventStore<MembersState>({
  initialState: { members: {} },
  handlers: {
    READY: (_state, { guilds }) => ({
      members: Object.fromEntries(guilds.map(({ guild, members }) => [guild.id, mergeMembers({}, members)])),
    }),

    READY_SUPPLEMENTAL: (state, { members }) => {
      return Object.entries(members).reduce((updated, [guildId, added]) => add(updated, guildId, added), state);
    },

    GUILD_CREATE: (state, { guild, members }) => add(state, guild.id, members),
    GUILD_DELETE: ({ members }, { id }) => ({ members: omit(members, id) }),

    GUILD_MEMBER_ADD: (state, { guild_id: guildId, ...member }) => add(state, guildId, [member as RawMember]),
    GUILD_MEMBER_UPDATE: (state, { guild_id: guildId, ...member }) => add(state, guildId, [member as RawMember]),
    GUILD_MEMBER_REMOVE: (state, { guild_id: guildId, user }) => remove(state, guildId, [user.id]),

    MEMBER_ROLES_CHANGE: (state, { guildId, userId, addedIds, removedIds }) => {
      return updateGuild(state, guildId, (members) => {
        return updateKey(members, userId, (member) => ({
          ...member,
          roles: [...new Set([...member.roles, ...addedIds])].filter((id) => !removedIds.includes(id)),
        }));
      });
    },

    PROFILE_LOADED: (state, { guildId, profile }) => {
      return profile.guild_member ? add(state, guildId ?? undefined, [profile.guild_member as RawMember]) : state;
    },

    MEMBERS_LOADED: (state, { guildId, members }) => add(state, guildId, members),

    // The people who weren't found left while nobody told us.
    GUILD_MEMBERS_CHUNK: (state, { guild_id: guildId, members, not_found: missing = [] }) => {
      return remove(add(state, guildId, members), guildId, missing);
    },

    MEMBER_TIMEOUT_END: (state, { guildId, userId }) => {
      return updateGuild(state, guildId, (members) => {
        return updateKey(members, userId, (member) => ({ ...member, communication_disabled_until: null }));
      });
    },

    // Nobody tells us about each member who had it.
    GUILD_ROLE_DELETE: (state, { guild_id: guildId, role_id: roleId }) => {
      return updateGuild(state, guildId, (members) => removeRole(members, roleId));
    },

    GUILD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, ops }) => {
      return add(state, guildId, getListMembers(ops).map(withoutPresence));
    },

    THREAD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, members }) => {
      return add(
        state,
        guildId,
        members.flatMap(({ member }) => member ?? []),
      );
    },

    THREAD_MEMBERS_UPDATE: (state, { guild_id: guildId, added_members: added = [] }) => {
      return add(
        state,
        guildId,
        added.flatMap(({ member }) => member ?? []),
      );
    },

    TYPING_START: (state, { guild_id: guildId, member }) => add(state, guildId, member ? [member as RawMember] : []),
    MESSAGE_CREATE: (state, message) => add(state, message.guild_id, getMessageMembers(message)),

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: voiceStates }) => {
      return voiceStates.reduce((updated, { guild_id: guildId, member }) => {
        return add(updated, guildId, member ? [member] : []);
      }, state);
    },

    EMBEDDED_ACTIVITY_UPDATE_V2: (state, { location, participants }) => {
      return add(
        state,
        location.guild_id ?? undefined,
        participants.flatMap(({ member }) => member ?? []),
      );
    },

    PASSIVE_UPDATE_V2: (state, { guild_id: guildId, updated_members: members = [] }) => add(state, guildId, members),

    LOGOUT: () => ({ members: {} }),
  },
});
