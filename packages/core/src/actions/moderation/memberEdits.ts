import type { ActionContext } from '@core/actions/context';
import { Routes, SECOND } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { RawMember } from '@core/gateway/normalize';
import type { Member } from '@core/types';

export interface MemberChanges {
  nick?: string | null;

  /** All of them, not only new ones. */
  roles?: string[];

  /** In voice channels. */
  mute?: boolean;

  deaf?: boolean;

  /** Moves them there. Null disconnects them. */
  channel_id?: string | null;

  flags?: number;
}

export interface BulkResult {
  applied_user_ids: string[];

  /** Nothing had to change for these. */
  unchanged_user_ids: string[];

  failed: { user_id: string; [name: string]: unknown }[];
}

/** What changes in the number of people with each role. */
const toRoleChanges = (before: string[], after: string[]) => ({
  ...Object.fromEntries(after.filter((id) => !before.includes(id)).map((id) => [id, 1])),
  ...Object.fromEntries(before.filter((id) => !after.includes(id)).map((id) => [id, -1])),
});

/** Null ends it. */
const toTimeoutEnd = (seconds: number | null) => {
  return seconds === null ? null : new Date(Date.now() + seconds * SECOND).toISOString();
};

export const createMemberEditActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const edit = async (guildId: string, userId: string, body: object, reason?: string) => {
    const member = await rest.patch<RawMember>(Routes.members.root(guildId, userId), { body, reason });

    // The gateway only says it for members that the client is subscribed to.
    dispatcher.dispatch('GUILD_MEMBER_UPDATE', { ...member, guild_id: guildId } as AppEvents['GUILD_MEMBER_UPDATE']);
  };

  /** Like in `edit`, the gateway may not say it. Members that the client doesn't know are skipped. */
  const updateMembers = (guildId: string, userIds: string[], update: (member: Member) => Partial<Member>) => {
    const known = stores.members.getState().members[guildId] ?? {};
    const { users } = stores.users.getState();

    for (const userId of userIds) {
      const member = known[userId];
      const user = users[userId];

      if (member && user) {
        dispatcher.dispatch('GUILD_MEMBER_UPDATE', {
          ...member,
          ...update(member),
          user,
          guild_id: guildId,
        } as AppEvents['GUILD_MEMBER_UPDATE']);
      }
    }
  };

  return {
    updateMember: async (guildId: string, userId: string, changes: MemberChanges) => {
      const before = stores.members.getState().members[guildId]?.[userId]?.roles;

      await edit(guildId, userId, changes);

      if (before && changes.roles) {
        dispatcher.dispatch('ROLE_MEMBERS_CHANGED', { guildId, changes: toRoleChanges(before, changes.roles) });
      }
    },

    kick: (guildId: string, userId: string, reason?: string) => {
      return rest.delete(Routes.members.root(guildId, userId), { query: { reason } });
    },

    kickMany: async (guildId: string, userIds: string[], reason?: string) => {
      const result = await rest.post<BulkResult>(Routes.members.kickBulk(guildId), {
        body: { user_ids: userIds },
        reason,
      });

      for (const id of result.applied_user_ids) {
        dispatcher.dispatch('GUILD_MEMBER_REMOVE', {
          guild_id: guildId,
          user: { id },
        } as AppEvents['GUILD_MEMBER_REMOVE']);
      }

      return result;
    },

    /** Null ends the timeout. */
    timeOut: (guildId: string, userId: string, seconds: number | null, reason?: string) => {
      return edit(guildId, userId, { communication_disabled_until: toTimeoutEnd(seconds) }, reason);
    },

    timeOutMany: async (guildId: string, userIds: string[], seconds: number | null, reason?: string) => {
      const end = toTimeoutEnd(seconds);

      const result = await rest.post<BulkResult>(Routes.members.timeOutBulk(guildId), {
        body: { user_ids: userIds, communication_disabled_until: end },
        reason,
      });

      updateMembers(guildId, result.applied_user_ids, () => ({ communication_disabled_until: end }));

      return result;
    },

    editRoles: async (guildId: string, userIds: string[], roleIds: string[], action: 'add' | 'remove') => {
      const result = await rest.post<BulkResult>(Routes.members.editRolesBulk(guildId), {
        body: { role_ids: roleIds, action, user_ids: userIds },
      });

      updateMembers(guildId, result.applied_user_ids, ({ roles }) => ({
        roles: action === 'add' ? [...new Set([...roles, ...roleIds])] : roles.filter((id) => !roleIds.includes(id)),
      }));

      return result;
    },

    /** For the page of one role. */
    addToRole: async (guildId: string, roleId: string, userIds: string[]) => {
      const added = await rest.patch<Record<string, RawMember>>(Routes.roles.members(guildId, roleId), {
        body: { member_ids: userIds },
      });

      dispatcher.dispatch('ROLE_MEMBERS_CHANGED', { guildId, changes: { [roleId]: Object.keys(added).length } });

      return added;
    },
  };
};
