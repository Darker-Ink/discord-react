import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './RowContent.module.css';

export interface RowContentProps {
  icon: ReactNode;

  /** What the icon means, when it says more than the name does. */
  iconLabel?: string;

  name: string;

  /** Small text after the name. */
  note?: string;

  username?: string;

  /** At the end of the row. */
  trailing?: string;

  mentions?: number;
  isUnread?: boolean;

  /** Between the name and the note. */
  children?: ReactNode;
}

export const RowContent = ({
  icon,
  iconLabel,
  name,
  note,
  username,
  trailing,
  mentions = 0,
  isUnread = false,
  children,
}: RowContentProps) => (
  <div className={clsx(styles.content, { [styles.unread]: isUnread || mentions > 0 })}>
    <div className={styles.icon} role={iconLabel && 'img'} aria-label={iconLabel}>
      {icon}
    </div>

    <div className={styles.names}>
      <span className={styles.name}>{name}</span>
      {mentions > 0 && <div className={styles.badge}>{mentions}</div>}
      {children}
      {username && <span className={styles.username}>{username}</span>}
      {note && <span className={styles.note}>{note}</span>}
    </div>

    {trailing && <div className={styles.trailing}>{trailing}</div>}
  </div>
);
