import { isForum, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, ForumIcon, Text, ThreadIcon } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { threadModals } from '@/features/threads';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './MoreThreadsPopout.module.css';
import { MoreThreadsRow } from './MoreThreadsRow';

const MAX_THREADS = 3;
const MAX_POSTS = 5;

interface MoreThreadsPopoutProps {
  channel: Channel;
  threads: Channel[];
  onClose: () => void;
}

export const MoreThreadsPopout = ({ channel, threads, onClose }: MoreThreadsPopoutProps) => {
  const isForumChannel = isForum(channel);
  const Icon = isForumChannel ? ForumIcon : ThreadIcon;

  const showAll = () => {
    onClose();

    if (isForumChannel) {
      navigate(getChannelPath(channel.guild_id, channel.id));
    } else {
      void threadModals.browser.open({ channel });
    }
  };

  return (
    <div className={styles.popout}>
      <Text className={styles.title} variant="body-sm/medium" color="text-muted">
        {intl.string(isForumChannel ? t.ACTIVE_THREADS_POPOUT_HEADER_FORUM : t.ACTIVE_THREADS_POPOUT_HEADER)}
      </Text>

      <div className={styles.list}>
        {threads.slice(0, isForumChannel ? MAX_POSTS : MAX_THREADS).map((thread) => (
          <MoreThreadsRow key={thread.id} thread={thread} onOpen={onClose} />
        ))}

        <Clickable className={styles.row} onClick={showAll}>
          <Icon className={styles.icon} size="custom" color="currentColor" />

          <Text variant="body-sm/normal" color="none">
            {intl.string(t.ACTIVE_THREADS_POPOUT_LINK)}
          </Text>
        </Clickable>
      </div>
    </div>
  );
};
