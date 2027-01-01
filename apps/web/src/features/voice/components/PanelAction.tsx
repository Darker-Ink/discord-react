import clsx from 'clsx';
import { Clickable, Tooltip, type ClickableProps } from 'discord-mana';
import styles from './PanelAction.module.css';

interface PanelActionProps extends ClickableProps {
  label: string;

  /** What it does is on. */
  isActive?: boolean;

  /** It looks disabled, but a click tells why. */
  isUnavailable?: boolean;

  isDisabled?: boolean;

  /** Something that belongs to it is open. */
  isOpen?: boolean;
}

/** One of the wide buttons under the connection. */
export const PanelAction = ({
  label,
  isActive = false,
  isUnavailable = false,
  isDisabled = false,
  isOpen = false,
  className,
  ...props
}: PanelActionProps) => (
  <Tooltip text={label} ariaHidden shouldShow={!isOpen}>
    <Clickable
      {...props}
      className={clsx(
        styles.button,
        isActive && styles.active,
        isOpen && styles.open,
        (isDisabled || isUnavailable) && styles.disabled,
        className,
      )}
      aria-label={label}
      aria-disabled={isDisabled || undefined}
      onClick={isDisabled ? undefined : props.onClick}
    />
  </Tooltip>
);
