import { getSnowflakeTime, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { formatTimeAgo, Text, ThreadIcon, useMessageI18n } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { LastMessage } from './LastMessage';
import { Person } from './Person';
import styles from './ThreadActivity.module.css';

const SEPARATOR = '\u00a0 \u2022 \u00a0';

/** The last message of an active thread, or who started an archived one, and how long ago it was used. */
export const ThreadActivity = ({ thread }: { thread: Channel }) => {
  const { id, owner_id: ownerId, guild_id: guildId = '' } = thread;
  const owner = useUser(ownerId);
  const lastMessage = useClientStore('messagePreviews', ({ latest }) => latest[id]);
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(id)?.latestId ?? id);
  const time = formatTimeAgo(getSnowflakeTime(lastMessage?.id ?? latestId), undefined, useMessageI18n());

  if (!thread.thread_metadata?.archived) {
    return (
      <Text variant="body-sm/normal" className={styles.line}>
        {lastMessage ? (
          <LastMessage message={lastMessage} guildId={guildId} />
        ) : (
          intl.string(t.THREAD_BROWSER_NO_RECENT_MESSAGES)
        )}

        {SEPARATOR}
        {time}
      </Text>
    );
  }

  return (
    <Text variant="body-sm/normal" className={styles.line}>
      {owner ? (
        <>
          <Person user={owner} guildId={guildId} text={t.THREAD_BROWSER_STARTED_BY} />
          <span className={styles.bullet}>•</span>
        </>
      ) : (
        <span className={styles.icon}>
          <ThreadIcon size="custom" width={10} height={10} color="currentColor" />
        </span>
      )}

      <span>{intl.format(t.THREAD_BROWSER_LAST_ACTIVE_TIME, { time })}</span>
    </Text>
  );
};
