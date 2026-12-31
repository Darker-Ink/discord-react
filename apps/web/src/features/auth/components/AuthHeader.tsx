import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './AuthHeader.module.css';

interface AuthHeaderProps {
  title: string;
  description?: ReactNode;
}

export const AuthHeader = ({ title, description }: AuthHeaderProps) => (
  <header className={styles.header}>
    <Heading variant="heading-xl/semibold" color="text-strong">
      {title}
    </Heading>

    {description && (
      <Text variant="body-md/normal" color="text-default">
        {description}
      </Text>
    )}
  </header>
);
