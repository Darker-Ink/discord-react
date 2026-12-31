import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Text } from 'discord-mana';
import styles from './ProTip.module.css';

export interface ProTipProps {
  children: ReactNode;

  /** On one line with the text, and smaller. */
  inline?: boolean;

  className?: string;
}

/** A green "Protip:" with the tip under it. */
export const ProTip = ({ children, inline = false, className }: ProTipProps) => (
  <div className={clsx({ [styles.inline]: inline }, className)}>
    <Text className={styles.label} tag="div" variant="body-sm/semibold" color="text-feedback-positive">
      Protip:
    </Text>

    <Text className={styles.tip} variant="body-sm/normal" color="text-subtle">
      {children}
    </Text>
  </div>
);
