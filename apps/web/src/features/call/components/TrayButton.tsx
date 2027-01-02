import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Popout, Tooltip } from 'discord-mana';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import { HeldPopout } from './HeldPopout';
import styles from './TrayButton.module.css';

export interface TrayMenu {
  label?: string;

  /** Which side of the button it lines up with. */
  align?: 'center' | 'right';

  /** Between it and the button, in pixels. */
  spacing?: number;

  /** Opens over the button itself instead of over it and its arrow. Only `LargeButton` has it. */
  isOverButton?: boolean;

  render: (props: { onClose: () => void }) => ReactNode;
}

interface TrayButtonProps {
  label: string;

  /** 20 pixels wide. */
  icon: ReactNode;

  /** Red for something that's off and usually isn't, green for something that others see. */
  color?: 'red' | 'green';

  isDisabled?: boolean;

  /** It looks disabled, but a click tells why. */
  isUnavailable?: boolean;

  /** Leave it out if the button only opens its menu. */
  onClick?: () => void;

  /** Opens from an arrow next to the button, and on right click. */
  menu?: TrayMenu;

  /** Something else than `menu` that belongs to it is open. */
  isOpen?: boolean;

  onContextMenu?: (event: MouseEvent<HTMLElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/** One of the buttons under a call. */
export const TrayButton = ({
  label,
  icon,
  color,
  isDisabled = false,
  isUnavailable = false,
  onClick,
  menu,
  isOpen = false,
  onContextMenu,
  onMouseEnter,
  onMouseLeave,
}: TrayButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const hasArrow = menu !== undefined && onClick !== undefined;

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align={menu?.align ?? 'center'}
      spacing={menu?.spacing ?? 16}
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => <HeldPopout>{menu?.render({ onClose: closePopout })}</HeldPopout>}
    >
      {({ onClick: openMenu }, { isShown }) => (
        <div ref={ref} className={clsx(styles.group, color && styles[color], (isShown || isOpen) && styles.open)}>
          <Tooltip text={label} ariaHidden shouldShow={!isShown && !isOpen}>
            <Clickable
              className={clsx(
                styles.button,
                hasArrow && styles.attached,
                isUnavailable && styles.unavailable,
                isDisabled && styles.disabled,
              )}
              aria-label={label}
              aria-disabled={isDisabled || undefined}
              aria-haspopup={hasArrow || !menu ? undefined : 'menu'}
              onClick={isDisabled ? undefined : (onClick ?? openMenu)}
              onContextMenu={menu ? openMenu : onContextMenu}
              onMouseEnter={onMouseEnter}
              onMouseLeave={onMouseLeave}
            >
              <span className={styles.icon}>{icon}</span>
            </Clickable>
          </Tooltip>

          {hasArrow && (
            <Clickable
              className={styles.arrow}
              aria-label={menu.label ?? intl.string(t.MORE_OPTIONS)}
              aria-expanded={isShown}
              onClick={openMenu}
            >
              <ChevronSmallDownIcon
                className={clsx(isShown && styles.flipped)}
                size="custom"
                width={16}
                height={16}
                color="currentColor"
              />
            </Clickable>
          )}
        </div>
      )}
    </Popout>
  );
};
