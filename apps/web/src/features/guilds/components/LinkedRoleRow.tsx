import type { APIRole } from 'discord-api-types/v10';
import clsx from 'clsx';
import { CheckmarkSmallIcon, Clickable, LinkedRoleIcon, Text, int2hex } from 'discord-mana';
import styles from './LinkedRoleRow.module.css';

interface LinkedRoleRowProps {
  role: APIRole;
  hasRole: boolean;

  /** Logos of what the role needs. */
  icons: string[];

  onConnect: () => void;
}

export const LinkedRoleRow = ({ role, hasRole, icons, onConnect }: LinkedRoleRowProps) => (
  <Clickable className={clsx(styles.role, hasRole && styles.owned)} onClick={hasRole ? undefined : onConnect}>
    {hasRole && (
      <span className={styles.checkmark}>
        <CheckmarkSmallIcon size="xs" color="currentColor" />
      </span>
    )}

    <LinkedRoleIcon color={role.color ? int2hex(role.color) : undefined} size={24} />

    <Text className={styles.name} variant="body-md/medium" color="text-strong" lineClamp={1}>
      {role.name}
    </Text>

    <div className={styles.icons}>
      {icons.map((icon) => (
        <img key={icon} className={styles.icon} src={icon} alt="" />
      ))}
    </div>
  </Clickable>
);
