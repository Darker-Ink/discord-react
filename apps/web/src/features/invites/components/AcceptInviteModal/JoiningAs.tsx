import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import styles from './JoiningAs.module.css';

/** Guests can't change anything before they join, so it only says who they are. */
export const JoiningAs = ({ user }: { user: User }) => (
  <div className={styles.user}>
    <Text tag="span" variant="body-md/normal" color="text-default">
      {intl.string(t.MULTI_ACCOUNT_SERVER_INVITE_JOINING_AS)}
    </Text>

    <UserAvatar className={styles.avatar} user={user} size="SIZE_24" />

    <Text tag="span" variant="body-md/semibold" color="text-strong" className={styles.name}>
      {user.username}
    </Text>
  </div>
);
