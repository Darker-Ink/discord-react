import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Avatar, Text, getAvatarSize, getDefaultAvatarURL } from 'discord-mana';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/userNames';
import styles from './UserRow.module.css';

const SIZES = {
  /** One line with a small avatar, for lists to pick from. */
  sm: { avatar: 'SIZE_24', name: 'body-sm/normal', username: 'body-sm/normal' },

  /** The username is under the name. */
  md: { avatar: 'SIZE_40', name: 'body-md/semibold', username: 'body-sm/normal' },
} as const;

export interface UserRowProps {
  user: Person;
  size?: keyof typeof SIZES;

  /** Shown at the end of the row, like a button. */
  children?: ReactNode;

  className?: string;
}

export const UserRow = ({ user, size = 'sm', children, className }: UserRowProps) => {
  const variants = SIZES[size];

  return (
    <div className={clsx(styles.row, styles[size], className)}>
      <Avatar src={getDefaultAvatarURL(user, getAvatarSize(variants.avatar))} size={variants.avatar} aria-hidden />

      <div className={styles.names}>
        <Text className={styles.name} variant={variants.name} lineClamp={1}>
          {getDisplayName(user)}
        </Text>

        <Text className={styles.username} variant={variants.username} color="text-muted" lineClamp={1}>
          {getUserTag(user)}
        </Text>
      </div>

      {children && <div className={styles.trailing}>{children}</div>}
    </div>
  );
};
