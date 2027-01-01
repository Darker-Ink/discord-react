import { clsx } from 'clsx';
import { Clickable, Tooltip } from 'discord-mana';
import type { ReactNode, Ref } from 'react';
import styles from './SoundButton.module.css';

interface SoundActionProps {
  label: string;
  isDisabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** A small button over a sound. */
export const SoundAction = ({ label, isDisabled = false, onClick, children, ref }: SoundActionProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable
      innerRef={ref}
      className={clsx(styles.action, isDisabled && styles.disabled)}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        event.currentTarget.blur();

        if (!isDisabled) {
          onClick();
        }
      }}
    >
      {children}
    </Clickable>
  </Tooltip>
);
