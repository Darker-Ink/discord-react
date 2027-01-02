import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ConnectedPart.module.css';

interface ConnectedPartProps {
  title: string;

  /** Next to the title. */
  hint?: ReactNode;

  children: ReactNode;
}

export const ConnectedPart = ({ title, hint, children }: ConnectedPartProps) => (
  <div className={styles.part}>
    <div className={styles.header}>
      <Text variant="body-sm/medium" color="text-default">
        {title}
      </Text>

      {hint}
    </div>

    {children}
  </div>
);
