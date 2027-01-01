import { intl, t } from '@discord/i18n';
import type { APIRole } from 'discord-api-types/v10';
import { InlineNotice } from 'discord-mana';
import { defineConfirm, defineModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { automodModals } from './lib/automodModals';
import { showBulkResult } from './lib/resultToasts';

interface DeleteRoleProps {
  guildId: string;
  role: Pick<APIRole, 'id' | 'name' | 'tags'>;

  /** The role members need to take part in the server. */
  isVerificationRole?: boolean;
}

export const moderationModals = {
  ...automodModals,

  kick: defineModal(() => import('./components/KickModal').then((module) => module.KickModal)),
  ban: defineModal(() => import('./components/BanModal').then((module) => module.BanModal)),
  timeout: defineModal(() => import('./components/TimeoutModal').then((module) => module.TimeoutModal)),
  prune: defineModal(() => import('./components/PruneModal').then((module) => module.PruneModal)),
  editRoles: defineModal(() => import('./components/EditRolesModal').then((module) => module.EditRolesModal)),

  removeTimeout: defineModal(() => {
    return import('./components/RemoveTimeoutModal').then((module) => module.RemoveTimeoutModal);
  }),

  banDetails: defineModal(() => import('./components/BanDetailsModal').then((module) => module.BanDetailsModal)),

  addRoleMembers: defineModal(() => {
    return import('./components/AddRoleMembersModal').then((module) => module.AddRoleMembersModal);
  }),

  removeTimeouts: defineConfirm(({ guildId, userIds }: { guildId: string; userIds: string[] }) => ({
    title: intl.formatToPlainString(t.MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_TITLE, { count: userIds.length }),
    confirmText: intl.string(t.REMOVE_TIME_OUT),

    onConfirm: () => {
      return showBulkResult(client.moderation.timeOutMany(guildId, userIds, null), {
        success: t.MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_SUCCESS_TOAST,
        partial: t.MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_PARTIAL_TOAST,
        failed: t.MEMBER_SAFETY_BULK_REMOVE_TIMEOUT_FAILED_TOAST,
      });
    },
  })),

  deleteRole: defineConfirm(({ guildId, role, isVerificationRole }: DeleteRoleProps) => ({
    size: 'sm',
    variant: isVerificationRole ? 'primary' : 'critical',
    title: intl.string(t.SETTINGS_ROLES_DELETE_TITLE),
    subtitle: intl.format(t.SETTINGS_ROLES_DELETE_BODY, { name: role.name }),
    children: isVerificationRole && (
      <InlineNotice
        type="warning"
        role="none"
        message={intl.string(t.SETTINGS_ROLES_DELETE_VERIFICATION_ROLE_WARNING)}
      />
    ),
    confirmText: intl.string(t.DELETE),

    onConfirm: async () => {
      // Discord sends null for linked roles.
      if (role.tags?.guild_connections === null) {
        await client.roles.setRequirements(guildId, role.id, []);
      }

      // The question closes without waiting, and nothing says when it didn't work.
      void client.roles.delete(guildId, role.id).catch(() => undefined);
    },
  })),

  resolveReport: defineConfirm(({ channelId }: { channelId: string }) => ({
    setting: 'resolveReport',
    settingLabel: intl.string(t.REPORT_TO_MOD_RESOLVE_CONFIRM_DONT_SHOW_AGAIN),
    title: intl.string(t.REPORT_TO_MOD_RESOLVE_CONFIRM_HEADER),
    subtitle: intl.string(t.REPORT_TO_MOD_RESOLVE_CONFIRM_DESCRIPTION),
    confirmText: intl.string(t.REPORT_TO_MOD_RESOLVE_CONFIRM_RESOLVE),
    cancelText: null,
    variant: 'primary',
    onConfirm: () => client.reports.resolveFlag(channelId),
  })),
};
