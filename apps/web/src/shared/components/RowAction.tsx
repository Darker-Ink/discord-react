import clsx from 'clsx';
import { Clickable, Tooltip, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './RowAction.module.css';

interface RowActionProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  onClick?: () => void;
  className?: string;

  /** For rows that the arrow keys go through: Tab only reaches the buttons of the one that has the focus. */
  tabIndex?: number;
}

/** A small button in a list, in a row or next to a title. */
export const RowAction = ({ icon: Icon, label, onClick, className, tabIndex }: RowActionProps) => (
  <Tooltip text={label} ariaHidden>
    <Clickable className={clsx(styles.button, className)} aria-label={label} tabIndex={tabIndex} onClick={onClick}>
      <Icon className={styles.icon} size="xs" color="currentColor" />
    </Clickable>
  </Tooltip>
);
