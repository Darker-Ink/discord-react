import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './RingPulse.module.css';

interface RingPulseProps {
  /** Null while nobody rings. */
  direction: 'incoming' | 'outgoing' | null;

  className?: string;

  /** A round avatar. */
  children: ReactNode;
}

/** Waves around the avatar of someone who calls or is called. */
export const RingPulse = ({ direction, className, children }: RingPulseProps) => (
  <div className={clsx(styles.avatar, direction && styles[direction], className)}>{children}</div>
);
