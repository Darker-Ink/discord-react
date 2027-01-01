import clsx from 'clsx';
import { Clickable, Tooltip, type IconProps } from 'discord-mana';
import type { ComponentType, MouseEvent } from 'react';
import styles from './PersonAction.module.css';

interface PersonActionProps {
  icon: ComponentType<IconProps>;
  tooltip: string;

  /** What screen readers say, with the name of the person in it. */
  label: string;

  /** The color of the icon under the mouse. */
  variant?: 'accept' | 'deny';

  isHighlighted: boolean;
  isLoading?: boolean;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}

/** A round button at the end of a row. */
export const PersonAction = ({
  icon: Icon,
  tooltip,
  label,
  variant,
  isHighlighted,
  isLoading = false,
  onClick,
}: PersonActionProps) => (
  <Tooltip text={tooltip} ariaHidden>
    <Clickable
      className={clsx(
        styles.action,
        variant && styles[variant],
        isHighlighted && styles.highlighted,
        isLoading && styles.loading,
      )}
      aria-label={label}
      aria-disabled={isLoading || undefined}
      onClick={isLoading ? undefined : onClick}
    >
      <Icon size="custom" width={20} height={20} color="currentColor" />
    </Clickable>
  </Tooltip>
);
