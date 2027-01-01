import { tokens } from 'discord-mana';
import type { IconDecoration } from '@/features/settings/lib/nodes/types';
import styles from './IconSquare.module.css';

/** The square with an icon at the start of a row. */
export const IconSquare = ({
  icon: Icon,
  color = 'currentColor',
  backgroundColor = tokens.colors.BACKGROUND_MOD_MUTED,
}: IconDecoration) => (
  <div
    className={styles.square}
    style={{ backgroundColor: typeof backgroundColor === 'string' ? backgroundColor : backgroundColor.css }}
  >
    <Icon color={color} />
  </div>
);
