import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ValuePill.module.css';

export const ValuePill = ({ children }: { children: ReactNode }) => (
  <Text className={styles.pill} variant="body-xs/medium" color="interactive-text-default">
    {children}
  </Text>
);
