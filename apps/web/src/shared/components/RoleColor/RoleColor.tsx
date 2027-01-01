import type { Guild, Role } from '@discord/core';
import { accessibility } from '@discord/settings';
import {
  DEFAULT_ROLE_COLOR_STRING,
  getEnhancedColorStrings,
  getRoleColorString,
  getRoleColorStrings,
  LinkedRoleIcon,
  RoleCircle,
  RoleDot,
} from 'discord-mana';
import styles from './RoleColor.module.css';

interface RoleColorProps {
  guild: Guild;
  role: Role;
}

/** A dot or a circle in front of a role's name, whichever the user chose. */
export const RoleColor = ({ guild, role }: RoleColorProps) => {
  const roleStyle = accessibility.use('roleStyle');
  const color = getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING;
  const colors = getEnhancedColorStrings(guild.features, getRoleColorStrings(role));

  if (role.tags?.guild_connections !== undefined) {
    return <LinkedRoleIcon size={12} color={color} className={styles.linked} />;
  }

  return roleStyle === 'dot' ? (
    <RoleDot color={color} colors={colors} background={false} tooltip={false} />
  ) : (
    <RoleCircle color={color} colors={colors} />
  );
};
