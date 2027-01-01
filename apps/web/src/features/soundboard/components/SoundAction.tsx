import { Clickable, Tooltip } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SoundButton.module.css';

interface SoundActionProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
}

/** A small button over a sound. */
export const SoundAction = ({ label, onClick, children }: SoundActionProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable
      className={styles.action}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        event.currentTarget.blur();
        onClick();
      }}
    >
      {children}
    </Clickable>
  </Tooltip>
);
