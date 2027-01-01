import { getSortedRoles, type Guild, type Member } from '@discord/core';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

/** The roles that the user could give someone who doesn't have them, highest first. */
export const useGivableRoles = (guild: Guild, member: Member) => {
  // What the user can do is the reason to look again.
  useGuildPermissions(guild.id);

  return getSortedRoles(guild).filter((role) => {
    return (
      role.id !== guild.id &&
      !role.managed &&
      !member.roles.includes(role.id) &&
      client.permissions.canManageRole(guild.id, role)
    );
  });
};
