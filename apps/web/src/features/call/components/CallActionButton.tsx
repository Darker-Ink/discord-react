import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Popout, Tooltip, type MenuIconComponent } from 'discord-mana';
import { useRef, type ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import styles from './CallActionButton.module.css';

interface CallActionButtonProps {
  label: string;
  Icon: MenuIconComponent;

  /** Green to join, red to leave or turn down. */
  color: 'join' | 'leave';

  isDisabled?: boolean;

  /** It looks disabled, but a click tells why. */
  isUnavailable?: boolean;

  onClick: () => void;

  /** Opens from an arrow next to the icon, and on right click. */
  renderMenu?: (props: { onClose: () => void }) => ReactNode;

  menuLabel?: string;
  className?: string;
}

/** A large colored button that joins or ends a call. */
export const CallActionButton = ({
  label,
  Icon,
  color,
  isDisabled = false,
  isUnavailable = false,
  onClick,
  renderMenu,
  menuLabel = intl.string(t.MORE_OPTIONS),
  className,
}: CallActionButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isFaded = isDisabled || isUnavailable;

  const renderButton = (openMenu?: () => void) => (
    <Tooltip text={label} ariaHidden>
      <Clickable
        className={clsx(styles.button, !openMenu && [styles.single, styles[color], isFaded && styles.faded, className])}
        aria-label={label}
        aria-disabled={isDisabled || undefined}
        onClick={isDisabled ? undefined : onClick}
        onContextMenu={openMenu}
      >
        <Icon size="custom" width={20} height={20} color="currentColor" />
      </Clickable>
    </Tooltip>
  );

  if (!renderMenu) {
    return renderButton();
  }

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="center"
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => renderMenu({ onClose: closePopout })}
    >
      {({ onClick: openMenu }, { isShown }) => (
        <div ref={ref} className={clsx(styles.group, styles[color], isFaded && styles.faded, className)}>
          {renderButton(openMenu as () => void)}

          <Clickable className={styles.caret} aria-label={menuLabel} aria-expanded={isShown} onClick={openMenu}>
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
