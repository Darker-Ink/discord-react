import { FocusRingScope, useFocusLock } from 'discord-mana';
import { useRef, type ReactNode } from 'react';
import styles from './LayerHost.module.css';

export const LayerFrame = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useFocusLock(ref);

  return (
    <div ref={ref} className={styles.frame} role="dialog" aria-modal tabIndex={-1} data-layer>
      <FocusRingScope containerRef={ref}>{children}</FocusRingScope>
    </div>
  );
};
