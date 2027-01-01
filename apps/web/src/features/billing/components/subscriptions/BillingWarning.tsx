import { CircleErrorIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './BillingWarning.module.css';

interface BillingWarningProps {
  isCritical?: boolean;
  children: ReactNode;
}

/** Something about a subscription that needs to be fixed. */
export const BillingWarning = ({ isCritical = false, children }: BillingWarningProps) => (
  <div className={styles.warning}>
    <CircleErrorIcon
      size="custom"
      width={20}
      height={20}
      color={isCritical ? 'var(--red-360)' : 'var(--yellow-260)'}
      className={styles.icon}
    />

    <Text variant="body-sm/normal">{children}</Text>
  </div>
);
