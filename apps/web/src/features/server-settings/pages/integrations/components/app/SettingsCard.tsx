import { clsx } from 'clsx';
import { Card, Divider, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SettingsCard.module.css';

interface SettingsCardProps {
  title: string;

  /** At the end of the header, like a button or a search. */
  trailing: ReactNode;

  isInModal?: boolean;
  children: ReactNode;
}

/** A list with a header. */
export const SettingsCard = ({ title, trailing, isInModal = false, children }: SettingsCardProps) => (
  <Card className={clsx(styles.card, isInModal && styles.isInModal)}>
    <div className={styles.header}>
      <Text variant="body-sm/semibold">{title}</Text>
      <div>{trailing}</div>
    </div>

    {isInModal && <Divider />}
    {children}
  </Card>
);
