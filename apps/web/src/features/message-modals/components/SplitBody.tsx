import type { ReactNode } from 'react';
import clsx from 'clsx';
import { AdvancedScrollerThin } from 'discord-mana';
import styles from './SplitBody.module.css';

interface SplitBodyProps {
  sidebar: ReactNode;
  children: ReactNode;

  /** For a sidebar with tabs. */
  panelLabel?: string;

  className?: string;
}

/** A modal's body with something to pick on the left and what belongs to it on the right. */
export const SplitBody = ({ sidebar, children, panelLabel, className }: SplitBodyProps) => (
  <>
    <div className={styles.divider} />

    <div className={clsx(styles.body, className)}>
      <AdvancedScrollerThin fade className={styles.sidebar}>
        {sidebar}
      </AdvancedScrollerThin>

      <div className={styles.content} role={panelLabel && 'tabpanel'} aria-label={panelLabel}>
        {children}
      </div>
    </div>
  </>
);
