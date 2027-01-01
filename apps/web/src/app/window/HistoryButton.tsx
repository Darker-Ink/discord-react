import { Clickable, Tooltip, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './HistoryButtons.module.css';

interface HistoryButtonProps {
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  shortcut: string;
  isDisabled: boolean;
  onClick: () => void;
}

export const HistoryButton = ({ icon: Icon, label, shortcut, isDisabled, onClick }: HistoryButtonProps) => (
  <Tooltip text={label} keyboardShortcut={shortcut} shouldShow={!isDisabled} ariaHidden>
    <Clickable
      className={styles.button}
      aria-label={label}
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      onClick={onClick}
    >
      <Icon size="xs" color="currentColor" />
    </Clickable>
  </Tooltip>
);
