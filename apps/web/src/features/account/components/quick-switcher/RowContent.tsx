import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './RowContent.module.css';

export interface RowContentProps {
  icon: ReactNode;

  /** What the icon means, when it says more than the name does. */
  iconLabel?: string;

  /** It's cut off when it's too long. */
  name?: string;

  /** Small text after the name. */
  note?: string;

  username?: string;

  /** At the end of the row. */
  trailing?: string;

  hasSmallTrailing?: boolean;

  mentions?: number;
  isLowImportance?: boolean;
  isUnread?: boolean;

  /** After the name, and before the note. */
  children?: ReactNode;
}

export const RowContent = ({
  icon,
  iconLabel,
  name,
  note,
  username,
  trailing,
  hasSmallTrailing = false,
  mentions = 0,
  isLowImportance = false,
  isUnread = false,
  children,
}: RowContentProps) => (
  <div className={clsx(styles.content, { [styles.unread]: isUnread || mentions > 0 })}>
    <div className={styles.icon} role={iconLabel && 'img'} aria-label={iconLabel}>
      {icon}
    </div>

    <div className={styles.names}>
      {name !== undefined && <span className={styles.name}>{name}</span>}

      {mentions > 0 && (
        <div className={clsx(styles.badge, { [styles.lowImportance]: isLowImportance })}>{mentions}</div>
      )}

      {children}
      {username && <span className={styles.username}>{username}</span>}
      {note && <span className={styles.note}>{note}</span>}
    </div>

    {trailing && <div className={clsx(styles.trailing, { [styles.small]: hasSmallTrailing })}>{trailing}</div>}
  </div>
);
