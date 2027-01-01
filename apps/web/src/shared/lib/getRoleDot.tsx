import type { Role } from '@discord/core';
import type { RoleDot } from 'discord-mana';
import { DEFAULT_ROLE_COLOR_STRING, getRoleColorString, getRoleColorStrings, RoleCircle } from 'discord-mana';

/** The color of a role in front of a menu item. */
export const getRoleDot = (role: Role, Shape: typeof RoleCircle | typeof RoleDot = RoleCircle) => ({
  type: 'roleDot' as const,
  element: <Shape color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} colors={getRoleColorStrings(role)} />,
});
