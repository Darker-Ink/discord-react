import type { ReactNode } from 'react';
import clsx from 'clsx';
import { NumberBadge } from 'discord-mana';
import styles from './RowContent.module.css';

interface RowContentProps {
  icon: ReactNode;
  name: string;

  /** Small text after the name. */
  note?: string;

  username?: string;

  /** At the end of the row. */
  trailing?: string;

  mentions?: number;
  isUnread?: boolean;
}

export const RowContent = ({
  icon,
  name,
  note,
  username,
  trailing,
  mentions = 0,
  isUnread = false,
}: RowContentProps) => (
  <div className={clsx(styles.content, { [styles.unread]: isUnread || mentions > 0 })}>
    <span className={styles.icon}>{icon}</span>

    <span className={styles.names}>
      <span className={styles.name}>{name}</span>
      {mentions > 0 && <NumberBadge className={styles.badge} count={mentions} />}
      {username && <span className={styles.username}>{username}</span>}
      {note && <span className={styles.note}>{note}</span>}
    </span>

    {trailing && <span className={styles.trailing}>{trailing}</span>}
  </div>
);
