import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Clickable, Text, type APIUser } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useMember } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import styles from './PersonRow.module.css';

interface PersonRowProps {
  user: APIUser;

  /** Shows their nickname in this server. */
  guildId?: string;

  onClick?: () => void;

  /** The name is lighter in a list of voters. */
  isVoter?: boolean;

  /** Shown at the end while the row is hovered or something in it has the focus. */
  action?: ReactNode;
}

export const PersonRow = ({ user, guildId, onClick, isVoter = false, action }: PersonRowProps) => {
  const visibleUser = useVisibleUser(user);
  const member = useMember(guildId, user.id);

  return (
    <div className={clsx(styles.row, { [styles.voter]: isVoter })}>
      <Clickable className={styles.person} onClick={onClick}>
        <UserAvatar user={visibleUser} />

        <div className={styles.names}>
          <Text tag="strong" className={styles.name} variant={isVoter ? 'body-md/normal' : 'body-md/medium'}>
            <span>{getDisplayName(user, member)}</span>
          </Text>

          <div className={styles.username}>
            <span>{getUserTag(user)}</span>
          </div>
        </div>
      </Clickable>

      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
};
