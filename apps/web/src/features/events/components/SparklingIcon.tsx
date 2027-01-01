import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import sparkleBottom from '@/features/events/assets/sparkle-bottom.svg';
import sparkleTop from '@/features/events/assets/sparkle-top.svg';
import styles from './SparklingIcon.module.css';

/** An icon in a circle, with a sparkle on both sides. */
export const SparklingIcon = ({ children }: { children: ReactNode }) => (
  <div className={styles.artwork}>
    <img
      className={styles.sparkleBottom}
      src={sparkleBottom}
      alt={intl.string(t.MEMBER_VERIFICATION_VERIFICATION_ICON)}
    />

    <div className={styles.circle}>{children}</div>
    <img src={sparkleTop} alt={intl.string(t.MEMBER_VERIFICATION_VERIFICATION_ICON)} />
  </div>
);
