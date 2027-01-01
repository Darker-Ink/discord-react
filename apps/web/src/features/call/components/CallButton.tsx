import clsx from 'clsx';
import { Clickable, Tooltip, type MenuIconComponent, type TooltipPosition } from 'discord-mana';
import type { MouseEvent, ReactNode, Ref } from 'react';
import styles from './CallButton.module.css';

interface CallButtonProps {
  label: string;

  /** When the label isn't enough for a screen reader. */
  'aria-label'?: string;

  Icon?: MenuIconComponent;
  tooltipPosition?: TooltipPosition;

  /** What it opens is open. */
  isActive?: boolean;

  onClick: (event: MouseEvent<HTMLElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  ref?: Ref<HTMLElement>;

  /** Something else than an icon. */
  children?: ReactNode;
}

/** A plain icon in the header or the lower corners of a call. */
export const CallButton = ({
  label,
  'aria-label': ariaLabel = label,
  Icon,
  tooltipPosition = 'top',
  isActive = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  ref,
  children,
}: CallButtonProps) => (
  <Tooltip text={label} position={tooltipPosition} ariaHidden>
    <Clickable
      innerRef={ref as Ref<HTMLDivElement>}
      className={clsx(styles.button, isActive && styles.active)}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {Icon ? <Icon size="md" color="currentColor" /> : children}
    </Clickable>
  </Tooltip>
);
