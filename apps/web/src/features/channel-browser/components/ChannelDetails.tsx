import { getSnowflakeTime, isForum, isVocal, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { TopicMarkdown } from '@/features/chat/components/TopicMarkdown';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './ChannelDetails.module.css';

/** How active a channel is, and what it's about. */
export const ChannelDetails = ({ channel }: { channel: Channel }) => {
  const { id, guild_id: guildId, topic } = channel;
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(id)?.latestId) ?? id;

  const postCount = useClientStore('channels', ({ byGuild }) => {
    return isForum(channel)
      ? Object.values(byGuild[guildId ?? ''] ?? {}).filter((post) => {
          return post.parent_id === id && !post.thread_metadata?.archived;
        }).length
      : 0;
  });

  return (
    <div className={styles.details}>
      {postCount > 0 && (
        <Text className={styles.detail} variant="body-xs/normal">
          {intl.formatToPlainString(t.ACTIVE_FORUM_POST_COUNT, { count: postCount })}
        </Text>
      )}

      {!isVocal(channel) && (
        <Text className={styles.detail} variant="body-xs/normal">
          {intl.formatToPlainString(t.CHANNEL_BROWSER_ACTIVE_TEXT, { timeAgo: timeAgo(getSnowflakeTime(latestId)) })}
        </Text>
      )}

      {topic && (
        <Text className={styles.topic} variant="body-xs/normal">
          <TopicMarkdown channel={channel} topic={topic} isInline />
        </Text>
      )}
    </div>
  );
};
