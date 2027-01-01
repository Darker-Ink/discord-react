import { intl, t } from '@discord/i18n';
import { getBadgeCountString, Text } from 'discord-mana';
import styles from './PostCount.module.css';

interface PostCountProps {
  newCount: number;

  /** Posts with new messages. Only shown when none are new. */
  unreadCount: number;
}

/** What's new in a forum. */
export const PostCount = ({ newCount, unreadCount }: PostCountProps) =>
  newCount > 0 ? (
    <Text className={styles.newPosts} variant="body-xs/semibold" color="text-brand">
      {intl.format(t.CHANNEL_NEW_POSTS_LABEL, { count: getBadgeCountString(newCount) })}
    </Text>
  ) : (
    <Text variant="body-xs/semibold" color="text-muted">
      {getBadgeCountString(unreadCount)}
    </Text>
  );
