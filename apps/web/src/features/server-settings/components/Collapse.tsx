import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import styles from './Collapse.module.css';

interface CollapseProps {
  isExpanded: boolean;
  children: ReactNode;
}

/** Folds what's in it away. */
export const Collapse = ({ isExpanded, children }: CollapseProps) => (
  <div className={clsx(styles.collapse, isExpanded && styles.expanded)}>
    <div className={styles.content} inert={!isExpanded}>
      {children}
    </div>
  </div>
);
