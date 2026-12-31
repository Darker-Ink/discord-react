import { getSnowflakeTime, type Channel } from '@discord-react/core';
import { formatTimeAgo, Text, ThreadIcon, useMessageI18n } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { LastMessage } from './LastMessage';
import { Person } from './Person';
import styles from './ThreadActivity.module.css';

const getLastActivity = ({ id, last_message_id: lastMessageId }: Channel) => getSnowflakeTime(lastMessageId ?? id);

/** The last message of an active thread, or who started an archived one, and how long ago it was used. */
export const ThreadActivity = ({ thread }: { thread: Channel }) => {
  const { id, owner_id: ownerId, guild_id: guildId = '' } = thread;
  const owner = useUser(ownerId);
  const lastMessage = useClientStore('messages', ({ histories }) => histories[id]?.messages.at(-1));
  const time = formatTimeAgo(getLastActivity(thread), undefined, useMessageI18n());

  if (!thread.thread_metadata?.archived) {
    return (
      <Text variant="body-sm/normal" className={styles.line}>
        {lastMessage ? <LastMessage message={lastMessage} guildId={guildId} /> : 'No recent messages'}
        &nbsp; • &nbsp;{time}
      </Text>
    );
  }

  return (
    <Text variant="body-sm/normal" className={styles.line}>
      {owner ? (
        <>
          <Person user={owner} guildId={guildId} label="Started by" />
          <span className={styles.bullet}>•</span>
        </>
      ) : (
        <span className={styles.icon}>
          <ThreadIcon size="custom" width={10} height={10} color="currentColor" />
        </span>
      )}

      <span>Last active {time}</span>
    </Text>
  );
};
