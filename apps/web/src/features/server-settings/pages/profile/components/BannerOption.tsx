import { clsx } from 'clsx';
import { Clickable, getGuildProfileBannerGradient, Tooltip } from 'discord-mana';
import styles from './BannerOption.module.css';

interface BannerOptionProps {
  color: string;
  label: string;
  tooltip: string;
  isSelected: boolean;
  isTabbable: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export const BannerOption = ({
  color,
  label,
  tooltip,
  isSelected,
  isTabbable,
  disabled,
  onSelect,
}: BannerOptionProps) => (
  <Tooltip text={tooltip} ariaHidden={tooltip !== label} asContainer>
    <Clickable
      role="radio"
      aria-checked={isSelected}
      aria-disabled={disabled}
      aria-label={label}
      tabIndex={!disabled && isTabbable ? 0 : -1}
      className={clsx(styles.option, disabled && styles.disabled)}
      style={{ background: getGuildProfileBannerGradient(color) }}
      onClick={disabled ? undefined : onSelect}
    >
      <div className={clsx(isSelected && styles.selected)} />
    </Clickable>
  </Tooltip>
);
