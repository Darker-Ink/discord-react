import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Tooltip } from 'discord-mana';
import styles from './CollapseButton.module.css';

interface CollapseButtonProps {
  isCollapsed: boolean;
  onClick: () => void;
}

export const CollapseButton = ({ isCollapsed, onClick }: CollapseButtonProps) => {
  const label = intl.string(isCollapsed ? t.EXPAND : t.COLLAPSE);

  return (
    <Tooltip text={label} ariaHidden>
      <Clickable className={styles.button} aria-label={label} onClick={onClick}>
        <ChevronSmallDownIcon className={clsx(styles.chevron, isCollapsed && styles.collapsed)} size="xs" />
      </Clickable>
    </Tooltip>
  );
};
