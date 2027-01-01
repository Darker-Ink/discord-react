import clsx from 'clsx';
import { Text } from 'discord-mana';
import styles from './PermissionBox.module.css';

interface PermissionBoxProps {
  title: string;
  permissions: string[];

  /** Yellow dots, for permissions that are on. */
  isWarning?: boolean;

  /** Has a border, and columns that are only as wide as their text. */
  isFitted?: boolean;
}

export const PermissionBox = ({ title, permissions, isWarning = false, isFitted }: PermissionBoxProps) => (
  <div className={clsx(styles.box, isWarning && styles.warning, isFitted && styles.fitted)}>
    <Text className={styles.title} variant="body-xs/semibold" color="text-muted">
      {title}
    </Text>

    <ul className={styles.permissions}>
      {permissions.map((permission) => (
        <li key={permission} className={styles.permission}>
          <span className={styles.dot} />

          <Text variant="body-sm/normal" color={isWarning ? 'text-default' : 'text-muted'}>
            {permission}
          </Text>
        </li>
      ))}
    </ul>
  </div>
);
