import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import styles from './StackedIcons.module.css';

interface StackedIconsProps {
  front: ReactNode;
  back?: ReactNode;
}

/** One or two pictures on top of each other, like the last apps that were connected. */
export const StackedIcons = ({ front, back }: StackedIconsProps) => (
  <div aria-hidden className={styles.container}>
    {back !== undefined && <div className={clsx(styles.frame, styles.rounded, styles.back)}>{back}</div>}
    <div className={clsx(styles.frame, styles.rounded, styles.front)}>{front}</div>
  </div>
);
