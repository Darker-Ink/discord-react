import { Clickable, Text } from 'discord-mana';
import type { ShortcutItem } from '@/features/channel-list/lib/listItems';
import styles from './ShortcutRow.module.css';

interface ShortcutRowProps extends ShortcutItem {
  height: number;
}

/** Opens something of the server that isn't a channel. None of them do anything yet. */
export const ShortcutRow = ({ label, Icon, height }: ShortcutRowProps) => (
  <li className={styles.row} style={{ height }}>
    <Clickable className={styles.button} focusProps={{ offset: { right: 4 } }}>
      <Icon className={styles.icon} size="custom" color="currentColor" />

      <Text className={styles.label} variant="body-md/medium" color="none" lineClamp={1}>
        {label}
      </Text>
    </Clickable>
  </li>
);
