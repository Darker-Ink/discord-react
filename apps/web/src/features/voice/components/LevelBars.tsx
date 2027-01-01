import clsx from 'clsx';
import type { ComponentPropsWithRef } from 'react';
import { SILENCE } from '@/features/voice/lib/silence';
import styles from './LevelBars.module.css';

interface LevelBarsProps extends ComponentPropsWithRef<'div'> {
  /** In decibels, from `SILENCE` to 0. */
  level: number;

  isLarge?: boolean;
}

/** How loud something is, in small bars from yellow to green. */
export const LevelBars = ({ level, isLarge = false, ...props }: LevelBarsProps) => (
  <div {...props}>
    <div className={clsx(styles.bars, isLarge && styles.large)}>
      <div className={styles.rest} style={{ insetInlineStart: `${level - SILENCE}%` }} />
    </div>
  </div>
);
