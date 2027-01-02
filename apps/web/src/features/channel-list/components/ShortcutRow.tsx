import clsx from 'clsx';
import { CircleErrorIcon, Clickable, NumberBadge, Text } from 'discord-mana';
import type { MouseEvent } from 'react';
import type { ShortcutItem } from '@/features/channel-list/lib/listItems';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import styles from './ShortcutRow.module.css';

interface ShortcutRowProps extends ShortcutItem {
  height: number;
  isSelected: boolean;
  onContextMenu?: (event: MouseEvent<HTMLElement>) => void;
}

/** Opens something of the server that isn't a channel. */
export const ShortcutRow = ({
  id,
  label,
  Icon,
  onClick,
  onContextMenu,
  hasWarning,
  count = 0,
  isSelected,
  height,
}: ShortcutRowProps) => (
  <li className={styles.row} style={{ height }} onContextMenu={onContextMenu}>
    <Clickable
      {...useRovingFocus(id)}
      className={clsx(styles.button, isSelected && styles.selected)}
      aria-current={isSelected ? 'page' : undefined}
      onClick={onClick}
      focusProps={{ offset: { right: 4 } }}
    >
      <Icon className={styles.icon} size="custom" color="currentColor" />

      <Text className={styles.label} variant="body-md/medium" color="none" lineClamp={1}>
        {label}
      </Text>

      {hasWarning && <CircleErrorIcon size="sm" color="var(--status-warning)" />}
      {count > 0 && <NumberBadge count={count} />}
    </Clickable>
  </li>
);
