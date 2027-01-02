import type { Guild } from '@discord/core';
import { linkedRoleModals } from '@/features/linked-roles/modals';
import { client } from '@/shared/lib/client';
import { isLinkedRole } from './linkedRoles';

/** Opens what one role asks for, or all linked roles when the user has it already. */
export const openLinkedRoles = (guild: Guild, roleId: string | null) => {
  const role = guild.roles[roleId ?? ''];
  const ownId = client.stores.currentUser.getState().user?.id ?? '';
  const hasRole = client.stores.members.getState().members[guild.id]?.[ownId]?.roles.includes(roleId ?? '');

  if (role && isLinkedRole(role) && !hasRole) {
    void linkedRoleModals.getRole.open({ guildId: guild.id, roleId: role.id });
  } else {
    void linkedRoleModals.list.open({ guildId: guild.id });
  }
};
