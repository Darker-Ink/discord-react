import type { ActionContext } from '@core/actions/context';
import { Routes, SECOND } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { RawMember } from '@core/gateway/normalize';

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

/** Null ends it. */
const toTimeoutEnd = (seconds: number | null) => {
  return seconds === null ? null : new Date(Date.now() + seconds * SECOND).toISOString();
};

export const createMemberEditActions = ({ rest, dispatcher }: ActionContext) => {
  const edit = async (guildId: string, userId: string, body: object, reason?: string) => {
    const member = await rest.patch<RawMember>(Routes.members.root(guildId, userId), { body, reason });

    // The gateway only says it for members that the client is subscribed to.
    dispatcher.dispatch('GUILD_MEMBER_UPDATE', { ...member, guild_id: guildId } as AppEvents['GUILD_MEMBER_UPDATE']);
  };

  return {
    updateMember: (guildId: string, userId: string, changes: MemberChanges) => edit(guildId, userId, changes),

    kick: (guildId: string, userId: string, reason?: string) => {
      return rest.delete(Routes.members.root(guildId, userId), { query: { reason } });
    },

    kickMany: (guildId: string, userIds: string[], reason?: string) => {
      return rest.post<BulkResult>(Routes.members.kickBulk(guildId), { body: { user_ids: userIds }, reason });
    },

    /** Null ends the timeout. */
    timeOut: (guildId: string, userId: string, seconds: number | null, reason?: string) => {
      return edit(guildId, userId, { communication_disabled_until: toTimeoutEnd(seconds) }, reason);
    },

    timeOutMany: (guildId: string, userIds: string[], seconds: number | null, reason?: string) => {
      return rest.post<BulkResult>(Routes.members.timeOutBulk(guildId), {
        body: { user_ids: userIds, communication_disabled_until: toTimeoutEnd(seconds) },
        reason,
      });
    },

    editRoles: (guildId: string, userIds: string[], roleIds: string[], action: 'add' | 'remove') => {
      return rest.post<BulkResult>(Routes.members.editRolesBulk(guildId), {
        body: { role_ids: roleIds, action, user_ids: userIds },
      });
    },

    /** For the page of one role. */
    addToRole: (guildId: string, roleId: string, userIds: string[]) => {
      return rest.patch<Record<string, RawMember>>(Routes.roles.members(guildId, roleId), {
        body: { member_ids: userIds },
      });
    },
  };
};
