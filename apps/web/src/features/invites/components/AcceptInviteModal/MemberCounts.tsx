import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import styles from './MemberCounts.module.css';

interface MemberCountsProps {
  online?: number;
  total?: number;
}

/** How many people are in a server or group, and how many of them are online. */
export const MemberCounts = ({ online, total }: MemberCountsProps) => {
  if (total === undefined) {
    return null;
  }

  return (
    <div className={styles.counts}>
      {Boolean(online) && (
        <div className={styles.count}>
          <i className={styles.onlineDot} />

          <Text tag="span" variant="body-sm/normal" color="text-default">
            {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_ONLINE, { membersOnline: online! })}
          </Text>
        </div>
      )}

      <div className={styles.count}>
        <i className={styles.dot} />

        <Text tag="span" variant="body-sm/normal" color="text-default">
          {intl.format(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count: total })}
        </Text>
      </div>
    </div>
  );
};
