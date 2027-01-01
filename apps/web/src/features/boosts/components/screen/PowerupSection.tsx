import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PowerupSection.module.css';

interface PowerupSectionProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** A title above cards in columns. */
export const PowerupSection = ({ title, description, children }: PowerupSectionProps) => (
  <div className={styles.section}>
    <div className={styles.header}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {title}
      </Heading>

      <Text variant="body-sm/normal">{description}</Text>
    </div>

    <div className={styles.cards}>{children}</div>
  </div>
);
