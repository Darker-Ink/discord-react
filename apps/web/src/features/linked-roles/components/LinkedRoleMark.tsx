import type { Guild, Role } from '@discord/core';
import { int2hex, LinkedRoleIcon, RoleIcon, useRoleIcon } from 'discord-mana';

interface LinkedRoleMarkProps {
  guild: Guild;
  role: Role;
  size: number;
  className?: string;
}

/** The role's own icon, or the link that all linked roles have. */
export const LinkedRoleMark = ({ guild, role, size, className }: LinkedRoleMarkProps) => {
  const icon = useRoleIcon({ role, guild, size });

  return icon ? (
    <RoleIcon {...icon} className={className} />
  ) : (
    <LinkedRoleIcon color={role.color ? int2hex(role.color) : undefined} size={size} className={className} />
  );
};
