import { CircleErrorIcon, ClockIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './CardStatus.module.css';

interface CardStatusProps {
  children: ReactNode;
  isError?: boolean;
}

/** On top of a card: when something happens, or why it didn't. */
export const CardStatus = ({ children, isError = false }: CardStatusProps) => (
  <div className={styles.status}>
    {isError ? (
      <CircleErrorIcon className={styles.error} size="xs" color="currentColor" />
    ) : (
      <ClockIcon size="xs" color="currentColor" />
    )}

    <Text variant="body-sm/medium" color="text-subtle">
      {children}
    </Text>
  </div>
);
