import type { ComponentType } from 'react';
import { ChevronLargeRightIcon, FocusRing, Text, tokens, type IconProps } from 'discord-mana';
import styles from './OptionRow.module.css';

interface OptionRowProps {
  icon: ComponentType<IconProps>;
  iconColor: string;
  label: string;
  onClick: () => void;
  autoFocus?: boolean;
}

export const OptionRow = ({ icon: Icon, iconColor, label, onClick, autoFocus }: OptionRowProps) => (
  <FocusRing>
    <button type="button" className={styles.row} onClick={onClick} autoFocus={autoFocus}>
      <Icon size="refresh_sm" color={iconColor} />

      <Text className={styles.label} variant="body-md/normal" lineClamp={1}>
        {label}
      </Text>

      <ChevronLargeRightIcon size="refresh_sm" color={tokens.colors.INTERACTIVE_ICON_DEFAULT} />
    </button>
  </FocusRing>
);
