import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { AvatarSizes, Button, Text } from 'discord-mana';
import { useState } from 'react';
import { allowAgain } from '@/features/settings/pages/messaging-permissions/lib/allowAgain';
import type { Restriction } from '@/features/settings/pages/messaging-permissions/hooks/useRestrictedPeople';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useUser } from '@/shared/hooks/useEntities';
import styles from './RestrictedPerson.module.css';

interface RestrictedPersonProps {
  userId: string;
  restriction: Restriction;

  /** Of everyone, also of who isn't shown yet. */
  isLast: boolean;
}

/** Someone who's blocked or ignored, with a button to undo it. They're gone from the list when it worked. */
export const RestrictedPerson = ({ userId, restriction, isLast }: RestrictedPersonProps) => {
  const user = useUser(userId);
  const [isLoading, setLoading] = useState(false);

  if (!user) {
    return null;
  }

  const undo = async () => {
    setLoading(true);

    if (!(await allowAgain(user, restriction))) {
      setLoading(false);
    }
  };

  return (
    <div className={clsx(styles.row, isLast && styles.last)}>
      <div className={styles.person}>
        <UserAvatar user={user} size={AvatarSizes.SIZE_40} />

        <div>
          <Text variant="body-md/semibold" color="text-strong">
            {user.global_name ?? user.username}
          </Text>

          <Text variant="body-sm/medium" color="text-default">
            {user.global_name ? user.username : null}
          </Text>
        </div>
      </div>

      <Button
        variant="secondary"
        text={intl.string(restriction === 'blocked' ? t.UNBLOCK : t.UNIGNORE)}
        loading={isLoading}
        onClick={() => void undo()}
      />
    </div>
  );
};
