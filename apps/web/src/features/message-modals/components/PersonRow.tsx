import type { ReactNode } from 'react';
import { Avatar, Clickable, Text, getDefaultAvatarURL, type APIUser } from 'discord-mana';
import { getDisplayName, getUserTag } from '@/shared/lib/userNames';
import styles from './PersonRow.module.css';

interface PersonRowProps {
  user: APIUser;
  onClick?: () => void;

  /** Shown at the end while the row is hovered or something in it has the focus. */
  action?: ReactNode;
}

export const PersonRow = ({ user, onClick, action }: PersonRowProps) => (
  <div className={styles.row}>
    <Clickable className={styles.person} onClick={onClick}>
      <Avatar aria-hidden size="SIZE_32" src={getDefaultAvatarURL(user, 32)} />

      <div className={styles.names}>
        <Text tag="strong" variant="body-md/medium" lineClamp={1}>
          {getDisplayName(user)}
        </Text>

        <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
          {getUserTag(user)}
        </Text>
      </div>
    </Clickable>

    {action && <div className={styles.action}>{action}</div>}
  </div>
);
