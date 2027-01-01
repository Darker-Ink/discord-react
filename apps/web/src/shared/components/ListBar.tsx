import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ListBar.module.css';

interface ListBarProps {
  position: 'top' | 'bottom';
  isShown: boolean;

  /** Should scroll to what it's about. */
  onClick: () => void;

  className?: string;
  children: ReactNode;
}

/** Tells about something that's outside of a scroller. Its parent needs `position: relative`. */
export const ListBar = ({ position, isShown, onClick, className, children }: ListBarProps) => (
  <div className={clsx(styles.container, styles[position])}>
    <Clickable
      className={clsx(styles.bar, !isShown && styles.hidden, className)}
      aria-hidden={!isShown}
      onClick={onClick}
    >
      {children}
    </Clickable>
  </div>
);
