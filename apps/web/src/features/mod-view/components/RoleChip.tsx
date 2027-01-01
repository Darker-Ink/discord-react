import type { Guild, Role } from '@discord/core';
import clsx from 'clsx';
import { DEFAULT_ROLE_COLOR_STRING, getRoleColorString, RolePill } from 'discord-mana';
import styles from './RoleChip.module.css';

/** The role's color, mostly see-through. */
const TINT_OPACITY = '27';

interface RoleChipProps {
  guild: Guild;
  role: Role;
  isHighest?: boolean;

  /** With the color of the role behind it. */
  isTinted?: boolean;
}

export const RoleChip = ({ guild, role, isHighest = false, isTinted = false }: RoleChipProps) => (
  <RolePill
    role={role}
    guild={guild}
    textVariant="body-xs/medium"
    className={clsx(styles.chip, isHighest && styles.highest)}
    style={{
      backgroundColor: isTinted
        ? `${getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING}${TINT_OPACITY}`
        : 'var(--background-mod-strong)',
    }}
  />
);
