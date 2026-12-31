import { toMember, type RawMember } from '@core/gateway/normalize';
import { isEqual, omit, updateKey } from '@core/lib';
import type { Member } from '@core/types';
import { createEventStore } from './createEventStore';
import { getListMembers, type ListMember } from './listMembers';

export interface MembersState {
  /** Server id, then user id. Only the members the client needed so far. */
  members: Record<string, Record<string, Member>>;
}

/** Members who didn't change stay the same objects, because they come with every message. */
const addMembers = (state: MembersState, guildId: string, added: Member[]): MembersState => {
  const known = state.members[guildId];
  const changed = added.filter((member) => !isEqual(known?.[member.user_id], member));

  if (known && changed.length === 0) {
    return state;
  }

  return {
    members: {
      ...state.members,
      [guildId]: { ...known, ...Object.fromEntries(changed.map((member) => [member.user_id, member])) },
    },
  };
};

const addRaw = (state: MembersState, guildId: string, member: RawMember) => {
  return addMembers(state, guildId, [toMember({ ...state.members[guildId]?.[member.user?.id ?? ''], ...member })]);
};

const addAllRaw = (state: MembersState, guildId: string, added: RawMember[]) => {
  return added.reduce((updated, member) => addRaw(updated, guildId, member), state);
};

/** The presence goes to its own store. */
const toListMember = ({ presence: _presence, ...member }: ListMember) => toMember(member);

export const createMembersStore = createEventStore<MembersState>({
  initialState: { members: {} },
  handlers: {
    READY: (_state, { guilds }) => {
      return guilds.reduce<MembersState>((state, { guild, members }) => addMembers(state, guild.id, members), {
        members: {},
      });
    },

    READY_SUPPLEMENTAL: (state, { members }) => {
      return Object.entries(members).reduce<MembersState>(
        (updated, [guildId, added]) => addMembers(updated, guildId, added),
        state,
      );
    },

    GUILD_CREATE: (state, { guild, members }) => addMembers(state, guild.id, members),
    GUILD_DELETE: ({ members }, { id }) => ({ members: omit(members, id) as MembersState['members'] }),

    GUILD_MEMBER_ADD: (state, { guild_id: guildId, ...member }) => addRaw(state, guildId, member as RawMember),
    GUILD_MEMBER_UPDATE: (state, { guild_id: guildId, ...member }) => addRaw(state, guildId, member as RawMember),

    GUILD_MEMBER_REMOVE: ({ members }, { guild_id: guildId, user }) => ({
      members: updateKey(members, guildId, (guildMembers) => omit(guildMembers, user.id)),
    }),

    GUILD_MEMBERS_CHUNK: (state, { guild_id: guildId, members }) => {
      return addMembers(state, guildId, members.map(toMember));
    },

    GUILD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, ops }) => {
      return addMembers(state, guildId, getListMembers(ops).map(toListMember));
    },

    TYPING_START: (state, { guild_id: guildId, member }) => {
      return guildId && member ? addRaw(state, guildId, member as RawMember) : state;
    },

    MESSAGE_CREATE: (state, { guild_id: guildId, member, author, webhook_id: webhookId }) => {
      return guildId && member && !webhookId ? addMembers(state, guildId, [{ ...member, user_id: author.id }]) : state;
    },

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: voiceStates }) => {
      return voiceStates.reduce((updated, { guild_id: guildId, member }) => {
        return guildId && member ? addRaw(updated, guildId, member) : updated;
      }, state);
    },

    PASSIVE_UPDATE_V2: (state, { guild_id: guildId, updated_members: members = [] }) => {
      return addAllRaw(state, guildId, members);
    },

    LOGOUT: () => ({ members: {} }),
  },
});
