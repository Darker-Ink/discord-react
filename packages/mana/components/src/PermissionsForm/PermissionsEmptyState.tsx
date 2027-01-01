import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Text } from '../Text';
import { usePermissionsI18n } from './permissionsI18n';
import imageStyles from './EmptyStateImage.module.css';
import styles from './PermissionsEmptyState.module.css';

export interface PermissionsEmptyStateProps {
  text?: ReactNode;
}

/** The picture and "No permissions found" the client shows when a permission search matches nothing. */
export const PermissionsEmptyState = ({ text }: PermissionsEmptyStateProps) => {
  const i18n = usePermissionsI18n();
  return (
    <div className={styles.container}>
      <div className={clsx(imageStyles.image, styles.image)} />
      <Text variant="body-sm/normal">{text ?? i18n.ROLE_PERMISSIONS_EMPTY_TEXT}</Text>
    </div>
  );
};

PermissionsEmptyState.displayName = 'PermissionsEmptyState';
