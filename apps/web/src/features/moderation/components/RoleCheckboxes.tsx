import type { ReactNode } from 'react';
import clsx from 'clsx';
import {
  Checkbox,
  DEFAULT_ROLE_COLOR_STRING,
  RoleCircle,
  ScrollerThin,
  Stack,
  getRoleColorString,
  getRoleColorStrings,
} from 'discord-mana';
import type { RoleSummary } from '@/features/moderation/lib/roles';
import styles from './RoleCheckboxes.module.css';

interface RoleCheckboxesProps {
  label: string;
  roles: RoleSummary[];
  selectedIds: Set<string>;

  /** Only what's selected can be changed. */
  isFull: boolean;

  /** Shown after the name. */
  renderCount?: (role: RoleSummary) => ReactNode;

  onToggle: (roleId: string) => void;
}

const createRoleIcon = (role: RoleSummary) => {
  const RoleIcon = ({ className }: { className?: string }) => (
    <span className={clsx(className, styles.icon)}>
      <RoleCircle color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} colors={getRoleColorStrings(role)} />
    </span>
  );

  return RoleIcon;
};

export const RoleCheckboxes = ({ label, roles, selectedIds, isFull, renderCount, onToggle }: RoleCheckboxesProps) => (
  <ScrollerThin className={styles.list}>
    <Stack gap={12} role="group" aria-label={label}>
      {roles.map((role) => {
        const isSelected = selectedIds.has(role.id);

        return (
          <Checkbox
            key={role.id}
            checked={isSelected}
            disabled={isFull && !isSelected}
            leadingIcon={createRoleIcon(role)}
            label={
              <>
                {role.name} {renderCount?.(role)}
              </>
            }
            onChange={() => onToggle(role.id)}
          />
        );
      })}
    </Stack>
  </ScrollerThin>
);
