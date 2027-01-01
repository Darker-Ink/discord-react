import {
  Avatar,
  Clickable,
  Heading,
  Markdown,
  StackedAvatars,
  Text,
  getDefaultAvatarURL,
  getSnowflakeDate,
  type APIMessage,
} from 'discord-mana';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { formatAgo } from '@/features/channels/lib/formatAgo';
import styles from './ActiveThreadRow.module.css';

const MAX_AVATARS = 5;

export interface ActiveThread {
  thread: ChannelSummary;
  parent?: ChannelSummary;
  lastMessage?: APIMessage;
  members: Person[];
}

interface ActiveThreadRowProps extends ActiveThread {
  /** Holding Shift opens a thread next to its channel. */
  onOpen: (options: { isSideBySide: boolean }) => void;
}

const Activity = ({ thread, lastMessage }: Pick<ActiveThread, 'thread' | 'lastMessage'>) => {
  const time = formatAgo(getSnowflakeDate(lastMessage?.id ?? thread.id));

  if (!lastMessage) {
    return <Text variant="body-sm/normal">No recent messages • {time}</Text>;
  }

  const { author, content } = lastMessage;

  return (
    <div className={styles.activity}>
      <Avatar className={styles.avatar} src={getDefaultAvatarURL(author, 16)} size="SIZE_16" aria-hidden />

      <Text className={styles.author} variant="body-sm/semibold" lineClamp={1}>
        {getDisplayName(author)}:
      </Text>

      <Text className={styles.message} variant="body-sm/normal" lineClamp={1}>
        {content ? <Markdown content={content} preset="forumPost" /> : 'Click to see attachment'}
      </Text>

      <Text className={styles.time} variant="body-sm/normal">
        • {time}
      </Text>
    </div>
  );
};

export const ActiveThreadRow = ({ thread, parent, lastMessage, members, onOpen }: ActiveThreadRowProps) => (
  <Clickable className={styles.row} onClick={(event) => onOpen({ isSideBySide: !event.shiftKey })}>
    <div className={styles.details}>
      <div className={styles.names}>
        <Heading variant="heading-sm/semibold" color="text-default" lineClamp={1}>
          {thread.name}
        </Heading>

        {parent && (
          <Text className={styles.parent} variant="body-sm/medium" color="text-muted">
            {getChannelLabel(parent)}
          </Text>
        )}
      </div>

      <Activity thread={thread} lastMessage={lastMessage} />
    </div>

    {members.length > 0 && (
      <StackedAvatars
        className={styles.members}
        maxUsers={MAX_AVATARS}
        users={members.map((user) => ({ ...user, getAvatarURL: (_guildId, size) => getDefaultAvatarURL(user, size) }))}
      />
    )}
  </Clickable>
);
