import clsx from 'clsx';
import { Text, type TextColor } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './FieldHint.module.css';

interface FieldHintProps {
  isShown: boolean;
  color?: TextColor;
  children: ReactNode;
}

/** Help under a field, that slides open while someone's typing in it. */
export const FieldHint = ({ isShown, color = 'text-default', children }: FieldHintProps) => (
  <div className={clsx(styles.hint, isShown && styles.shown)} inert={!isShown}>
    <Text className={styles.text} variant="body-sm/normal" color={color} role="status">
      {children}
    </Text>
  </div>
);
