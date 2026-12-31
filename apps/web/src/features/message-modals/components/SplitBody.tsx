import type { ReactNode } from 'react';
import clsx from 'clsx';
import { AdvancedScrollerThin } from 'discord-mana';
import styles from './SplitBody.module.css';

interface SplitBodyProps {
  /** Tabs, from top to bottom. */
  sidebar: ReactNode;

  sidebarLabel: string;
  children: ReactNode;
  className?: string;
}

/** A modal's body with something to pick on the left and what belongs to it on the right. */
export const SplitBody = ({ sidebar, sidebarLabel, children, className }: SplitBodyProps) => (
  <div className={clsx(styles.body, className)}>
    <AdvancedScrollerThin
      fade
      className={styles.sidebar}
      role="tablist"
      aria-orientation="vertical"
      aria-label={sidebarLabel}
    >
      {sidebar}
    </AdvancedScrollerThin>

    <div className={styles.content} role="tabpanel">
      {children}
    </div>
  </div>
);
