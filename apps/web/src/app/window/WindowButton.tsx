import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './WindowButtons.module.css';

interface WindowButtonProps {
  label: string;
  isCritical?: boolean;
  onClick: () => void;

  /** The shape, in a square of 12 pixels. */
  children: ReactNode;
}

export const WindowButton = ({ label, isCritical, onClick, children }: WindowButtonProps) => (
  <Clickable
    className={clsx(styles.button, isCritical && styles.critical)}
    aria-label={label}
    tabIndex={-1}
    onClick={onClick}
  >
    <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden>
      {children}
    </svg>
  </Clickable>
);
