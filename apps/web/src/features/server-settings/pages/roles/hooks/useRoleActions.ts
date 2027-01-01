import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { moderationModals } from '@/features/moderation';
import { canViewAsRole, viewAsRole } from '@/features/server-settings/lib/viewAsRole';
import { duplicateRole } from '@/features/server-settings/pages/roles/lib/duplicateRole';
import { useEditedRoles } from './useEditedRoles';
import { useRoleLock } from './useRoleLock';

/** What the menu of a role can do. `onDuplicate` gets the copy. */
export const useRoleActions = (guild: Guild, onDuplicate: (roleId: string) => void) => {
  const roles = useEditedRoles(guild);
  const getLock = useRoleLock(guild);

  return {
    /** Whether the role can be copied and deleted. */
    canChange: (role: Role) => {
      const isLinked = role.tags?.guild_connections === null;

      return role.id !== guild.id && (!role.managed || isLinked) && !getLock(role);
    },

    canViewAs: (role: Role) => canViewAsRole(guild, role),
    viewAs: (role: Role) => viewAsRole(guild.id, role),

    duplicate: async (role: Role) => {
      try {
        onDuplicate((await duplicateRole(guild, role, roles)).id);
      } catch {
        showToast({ text: intl.string(t.SOMETHING_WENT_WRONG), variant: 'critical' });
      }
    },

    remove: (role: Role) => {
      void moderationModals.deleteRole.open({
        guildId: guild.id,
        role,
        isVerificationRole: guild.verification_role_id === role.id,
      });
    },
  };
};

export type RoleActions = ReturnType<typeof useRoleActions>;
