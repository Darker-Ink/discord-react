import clsx from 'clsx';
import { FocusRing, Tooltip, type MenuIconComponent } from 'discord-mana';
import type { MouseEvent } from 'react';
import { useIsIdle } from '@/features/call/lib/idle';
import styles from './TileButton.module.css';

interface TileButtonProps {
  label: string;
  Icon: MenuIconComponent;

  /** It turns something on or off. */
  isPressed?: boolean;

  /** Only shown while the mouse is on the tile. */
  isOnHover?: boolean;

  isDisabled?: boolean;

  onClick: (event: MouseEvent<HTMLElement>) => void;
}

/** A small button in the corner of a tile. */
export const TileButton = ({
  label,
  Icon,
  isPressed,
  isOnHover = false,
  isDisabled = false,
  onClick,
}: TileButtonProps) => {
  const isIdle = useIsIdle();

  return (
    <Tooltip text={label} hideOnClick={false}>
      <span className={clsx(styles.wrapper, isOnHover && styles.onHover, isIdle && styles.idle)}>
        <FocusRing>
          <button
            type="button"
            className={styles.button}
            aria-label={label}
            aria-pressed={isPressed}
            disabled={isDisabled}
            onClick={(event) => {
              event.stopPropagation();
              onClick(event);
            }}
          >
            <Icon size="xs" color="currentColor" aria-hidden />
          </button>
        </FocusRing>
      </span>
    </Tooltip>
  );
};
