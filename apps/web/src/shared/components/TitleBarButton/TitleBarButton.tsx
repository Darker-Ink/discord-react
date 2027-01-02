import clsx from 'clsx';
import { Clickable, Mask, MaskIDs, Tooltip, useJumpSectionProps, type IconProps } from 'discord-mana';
import type { ComponentType, ReactNode, Ref } from 'react';
import styles from './TitleBarButton.module.css';

const ICON_SIZE = 18;

interface TitleBarButtonProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  onClick?: () => void;
  ref?: Ref<HTMLElement>;

  /** What it opens is open. */
  isSelected?: boolean;

  /** A red dot, for something the user should look at. */
  hasBadge?: boolean;

  isDisabled?: boolean;

  /** F6 goes to it. */
  isJumpSection?: boolean;

  /** For the icon, which goes with the button's state otherwise. */
  iconClassName?: string;
}

const Badged = ({ children }: { children: ReactNode }) => (
  <div className={styles.badged}>
    <Mask mask={MaskIDs.HEADER_BAR_BADGE_BOTTOM} width={ICON_SIZE} height={ICON_SIZE}>
      {children}
    </Mask>

    <span className={styles.badge} />
  </div>
);

export const TitleBarButton = ({
  icon: Icon,
  label,
  onClick,
  ref,
  isSelected = false,
  hasBadge = false,
  isDisabled = false,
  isJumpSection = false,
  iconClassName,
}: TitleBarButtonProps) => {
  const jumpSectionProps = useJumpSectionProps();
  const icon = <Icon size="sm" color="currentColor" className={iconClassName} />;

  return (
    <Tooltip text={label} position="bottom" ariaHidden>
      <Clickable
        {...(isJumpSection && jumpSectionProps)}
        innerRef={ref}
        className={clsx(styles.button, isSelected && styles.selected, isDisabled && styles.disabled)}
        aria-label={label}
        aria-disabled={isDisabled}
        onClick={isDisabled ? undefined : onClick}
      >
        {hasBadge ? <Badged>{icon}</Badged> : icon}
      </Clickable>
    </Tooltip>
  );
};
