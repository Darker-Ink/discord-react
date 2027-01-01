import type { ReactNode } from 'react';
import styles from './SpeakingPulse.module.css';

/** Waves around the avatar of someone who talks on stage. */
export const SpeakingPulse = ({ children }: { children: ReactNode }) => (
  <div className={styles.outer}>
    <div className={styles.inner}>{children}</div>
  </div>
);
