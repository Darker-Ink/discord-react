import clsx from 'clsx';
import { ChevronLargeRightIcon, Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './InfoRow.module.css';

/** Rows under each other. */
export const InfoCard = ({ children }: { children: ReactNode }) => <div className={styles.card}>{children}</div>;

interface InfoRowProps {
  icon: ReactNode;
  name: string;
  weight?: 'medium' | 'semibold';
  value: ReactNode;

  /** When there's more to see. */
  onOpen?: () => void;
}

export const InfoRow = ({ icon, name, weight = 'medium', value, onOpen }: InfoRowProps) => (
  <Clickable className={clsx(styles.row, onOpen && styles.openable)} onClick={onOpen}>
    <div className={styles.icon}>{icon}</div>

    <Text variant={`body-sm/${weight}`} color="text-default" className={styles.name}>
      {name}
    </Text>

    <div className={styles.value}>{value}</div>

    {onOpen && (
      <div className={styles.icon}>
        <ChevronLargeRightIcon size="custom" width={16} height={16} color="currentColor" />
      </div>
    )}
  </Clickable>
);
