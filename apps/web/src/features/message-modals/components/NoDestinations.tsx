import type { ReactNode } from 'react';
import { Text } from 'discord-mana';
import styles from './NoDestinations.module.css';

export const NoDestinations = ({ children }: { children: ReactNode }) => (
  <Text className={styles.text} variant="body-md/normal" color="text-muted">
    {children}
  </Text>
);
