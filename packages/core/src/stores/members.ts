import { toMember, type RawMember } from '@core/gateway/normalize';
import { omit, updateKey } from '@core/lib';
import type { Member } from '@core/types';
import { createEventStore } from './createEventStore';

export interface MembersState {
  /** Server id, then user id. Only the members the client needed so far. */
  members: Record<string, Record<string, Member>>;
}

const addMembers = ({ members }: MembersState, guildId: string, added: Member[]) => ({
  members: {
    ...members,
    [guildId]: { ...members[guildId], ...Object.fromEntries(added.map((member) => [member.user_id, member])) },
  },
});

const addRaw = (state: MembersState, guildId: string, member: RawMember) => {
  return addMembers(state, guildId, [toMember({ ...state.members[guildId]?.[member.user?.id ?? ''], ...member })]);
};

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

    MESSAGE_CREATE: (state, { guild_id: guildId, member, author, webhook_id: webhookId }) => {
      return guildId && member && !webhookId ? addMembers(state, guildId, [{ ...member, user_id: author.id }]) : state;
    },

    LOGOUT: () => ({ members: {} }),
  },
});
