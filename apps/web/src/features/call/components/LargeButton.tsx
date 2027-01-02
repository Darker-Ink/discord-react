import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Popout, Tooltip } from 'discord-mana';
import { useRef, type ReactNode, type Ref } from 'react';
import { intl, t } from '@discord/i18n';
import { HeldPopout } from './HeldPopout';
import styles from './LargeButton.module.css';
import type { TrayMenu } from './TrayButton';

interface LargeButtonProps {
  label: string;

  /** 20 pixels wide. */
  icon: ReactNode;

  /** Red for leaving, green for joining. */
  color: 'red' | 'green';

  isDisabled?: boolean;
  onClick: () => void;

  /** Opens from an arrow in the button, and on right click. */
  menu?: TrayMenu;

  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/** What joins or leaves a call. */
export const LargeButton = ({
  label,
  icon,
  color,
  isDisabled = false,
  onClick,
  menu,
  onMouseEnter,
  onMouseLeave,
}: LargeButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  const renderButton = (className: string, openMenu?: () => void) => (
    <Tooltip text={label} ariaHidden>
      <Clickable
        innerRef={buttonRef as Ref<HTMLElement>}
        className={clsx(className, isDisabled && styles.disabled)}
        aria-label={label}
        aria-disabled={isDisabled || undefined}
        onClick={isDisabled ? undefined : onClick}
        onContextMenu={openMenu}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <span className={styles.icon}>{icon}</span>
      </Clickable>
    </Tooltip>
  );

  if (!menu) {
    return renderButton(clsx(styles.single, styles[color]));
  }

  return (
    <Popout
      targetElementRef={menu.isOverButton ? buttonRef : ref}
      position="top"
      align={menu.align ?? 'center'}
      animation={Popout.Animation.FADE}
      spacing={menu.spacing ?? 8}
      renderPopout={({ closePopout }) => <HeldPopout>{menu.render({ onClose: closePopout })}</HeldPopout>}
    >
      {({ onClick: openMenu }, { isShown }) => (
        <div ref={ref} className={clsx(styles.group, styles[color], isShown && styles.open)}>
          {renderButton(styles.button, () => openMenu())}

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
        </div>
      )}
    </Popout>
  );
};
