import { ALL_DECORATIONS, DecorationsContext, FocusRingScope, useFocusLock } from 'discord-mana';
import { useRef, type ReactNode } from 'react';
import styles from './LayerHost.module.css';

/** Everything is shown in here, also what the user doesn't want to see elsewhere, because this is where it's changed. */
export const LayerFrame = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useFocusLock(ref);

  return (
    <div ref={ref} className={styles.frame} role="dialog" aria-modal tabIndex={-1} data-layer>
      <DecorationsContext value={ALL_DECORATIONS}>
        <FocusRingScope containerRef={ref}>{children}</FocusRingScope>
      </DecorationsContext>
    </div>
  );
};
