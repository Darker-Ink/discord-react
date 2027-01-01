import type { ReactNode } from 'react';
import styles from './PerkColumns.module.css';

interface PerkColumnsProps {
  children: ReactNode;

  /** What's to the right of it. */
  picture: ReactNode;
}

export const PerkColumns = ({ children, picture }: PerkColumnsProps) => (
  <div className={styles.columns}>
    <div className={styles.column}>{children}</div>
    <div className={styles.column}>{picture}</div>
  </div>
);
