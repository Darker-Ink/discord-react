import clsx from 'clsx';
import { Clickable, Tooltip, type IconProps } from 'discord-mana';
import type { AriaAttributes, ComponentType, MouseEventHandler, Ref } from 'react';
import styles from './RowAction.module.css';

interface RowActionProps extends Pick<AriaAttributes, 'aria-haspopup' | 'aria-expanded' | 'aria-controls'> {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;

  /** For what opens next to it. */
  buttonRef?: Ref<HTMLElement>;

  /** For rows that the arrow keys go through: Tab only reaches the buttons of the one that has the focus. */
  tabIndex?: number;
}

/** A small button in a list, in a row or next to a title. */
export const RowAction = ({ icon: Icon, label, buttonRef, className, ...props }: RowActionProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable {...props} innerRef={buttonRef} className={clsx(styles.button, className)} aria-label={label}>
      <Icon className={styles.icon} size="xs" color="currentColor" />
    </Clickable>
  </Tooltip>
);
