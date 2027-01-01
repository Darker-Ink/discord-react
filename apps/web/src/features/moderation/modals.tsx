import type { APIRole } from 'discord-api-types/v10';
import { InlineNotice } from 'discord-mana';
import { defineConfirm, defineModal } from '@/features/modals';
import { pluralize } from '@/shared/lib/pluralize';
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
    title: `Remove timeout from ${pluralize(userIds.length, 'member')}?`,
    confirmText: 'Remove Timeout',

    onConfirm: () => {
      return showBulkResult(client.moderation.timeOutMany(guildId, userIds, null), {
        success: 'Removed timeout for',
        failed: 'Couldn’t remove timeouts',
      });
    },
  })),

  deleteRole: defineConfirm(({ guildId, role, isVerificationRole }: DeleteRoleProps) => ({
    size: 'sm',
    variant: isVerificationRole ? 'primary' : 'critical',
    title: 'Delete Role',
    subtitle: (
      <>
        Are you sure you want to delete the <strong>{role.name}</strong> role? This action cannot be undone.
      </>
    ),
    children: isVerificationRole && (
      <InlineNotice
        type="warning"
        role="none"
        message="This role is set as the server's verification role. Deleting it will remove the verification role requirement."
      />
    ),
    confirmText: 'Delete',

    onConfirm: async () => {
      // Discord sends null for linked roles.
      if (role.tags?.guild_connections === null) {
        await client.roles.setRequirements(guildId, role.id, []);
      }

      await client.roles.delete(guildId, role.id);
    },
  })),

  resolveReport: defineConfirm(({ channelId }: { channelId: string }) => ({
    setting: 'resolveReport',
    title: 'Resolve flag?',
    subtitle: 'This will update the status of the flag to "Resolved". You can view and reopen them.',
    confirmText: 'Resolve',
    variant: 'primary',
    onConfirm: () => client.reports.resolveFlag(channelId),
  })),
};
