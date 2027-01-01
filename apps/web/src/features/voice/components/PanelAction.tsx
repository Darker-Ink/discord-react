import clsx from 'clsx';
import { Clickable, Text, Tooltip, type ClickableProps } from 'discord-mana';
import styles from './PanelAction.module.css';

interface PanelActionProps extends ClickableProps {
  label: string;

  /** Next to the icon, where there's space for it. */
  text?: string;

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
  text,
  isActive = false,
  isUnavailable = false,
  isDisabled = false,
  isOpen = false,
  className,
  children,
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
    >
      {children}

      {text && (
        <Text variant="body-md/medium" color="none">
          {text}
        </Text>
      )}
    </Clickable>
  </Tooltip>
);
