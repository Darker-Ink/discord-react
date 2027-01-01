import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './Collapsible.module.css';

interface CollapsibleProps {
  isCollapsed: boolean;
  children: ReactNode;
}

export const Collapsible = ({ isCollapsed, children }: CollapsibleProps) => (
  <div className={clsx(styles.collapsible, isCollapsed && styles.collapsed)}>
    <div className={styles.content} inert={isCollapsed}>
      {children}
    </div>
  </div>
);
