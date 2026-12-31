import type { CSSProperties, ReactNode } from 'react';
import styles from './MainLayout.module.css';
import { useSidebarWidth } from './sidebarWidth';

/** Apart from `MainLayout`, so dragging the edge of the lists doesn't render them again. */
export const LayoutGrid = ({ children }: { children: ReactNode }) => {
  const width = useSidebarWidth();

  return (
    <div className={styles.layout} style={{ '--custom-guild-sidebar-width': `${width}px` } as CSSProperties}>
      {children}
    </div>
  );
};
