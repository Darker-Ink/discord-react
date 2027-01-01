import { intl, t } from '@discord-react/intl';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { intl, t } from '@discord-react/intl';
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
      {intl.string(t.FORM_LABEL_ROLES_PRO_TIP)}:
    </Text>

    <Text className={styles.tip} variant="body-sm/normal" color="text-subtle">
      {children}
    </Text>
  </div>
);
