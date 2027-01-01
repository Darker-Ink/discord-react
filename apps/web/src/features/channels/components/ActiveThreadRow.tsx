import { intl, t } from '@discord/i18n';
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

  /** The color of the author's highest role that has one. */
  authorColor?: string;

  members: Person[];
}

interface ActiveThreadRowProps extends ActiveThread {
  /** Holding Shift opens a thread next to its channel. */
  onOpen: (options: { isSideBySide: boolean }) => void;
}

const SEPARATOR = '\u00a0 • \u00a0';

const Activity = ({ thread, lastMessage, authorColor }: Omit<ActiveThread, 'parent' | 'members'>) => {
  const time = formatAgo(getSnowflakeDate(lastMessage?.id ?? thread.id));

  if (!lastMessage) {
    return (
      <Text className={styles.activity} variant="body-sm/normal">
        {intl.string(t.THREAD_BROWSER_NO_RECENT_MESSAGES)}
        {SEPARATOR}
        {time}
      </Text>
    );
  }

  const { author, content } = lastMessage;

  return (
    <Text className={styles.activity} variant="body-sm/normal">
      <Avatar className={styles.avatar} src={getDefaultAvatarURL(author, 16)} size="SIZE_16" aria-hidden />

      <span className={styles.author} style={{ color: authorColor }}>
        {getDisplayName(author)}
      </span>

      {':\u00a0'}

      <span className={styles.message}>
        {content ? <Markdown content={content} preset="forumPost" /> : intl.string(t.REPLY_QUOTE_NO_TEXT_CONTENT)}
      </span>

      {SEPARATOR}
      {time}
    </Text>
  );
};

export const ActiveThreadRow = ({
  thread,
  parent,
  lastMessage,
  authorColor,
  members,
  onOpen,
}: ActiveThreadRowProps) => (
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

      <Activity thread={thread} lastMessage={lastMessage} authorColor={authorColor} />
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
