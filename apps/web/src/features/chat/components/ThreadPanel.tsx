import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeaderBar, XSmallIcon } from 'discord-mana';
import { closeThread, openThread, ThreadMoreButton } from '@/features/threads';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { ChannelTypeIcon } from './ChannelTypeIcon';
import { Conversation } from './Conversation';
import { NotificationsButton } from './NotificationsButton';
import styles from './ThreadPanel.module.css';

const ThreadToolbar = ({ thread }: { thread: Channel }) => (
  <>
    {!useIsPost(thread) && <NotificationsButton channel={thread} />}
    <ThreadMoreButton thread={thread} isInPanel />
    <HeaderBar.Icon icon={XSmallIcon} tooltip={intl.string(t.CLOSE)} onClick={() => closeThread(thread)} />
  </>
);

/** A thread with its messages, next to the channel that it's in. */
export const ThreadPanel = ({ thread }: { thread: Channel }) => {
  const isPost = useIsPost(thread);
  const { threadId, messageId } = useCurrentRoute();

  return (
    <section className={styles.panel} aria-label={thread.name ?? undefined}>
      <HeaderBar aria-label={intl.string(t.THREAD_HEADER_BAR_A11Y_LABEL)} toolbar={<ThreadToolbar thread={thread} />}>
        {!isPost && <ChannelTypeIcon channel={thread} />}

        <HeaderBar.Title level={2} onClick={() => openThread(thread, { isFullView: true })}>
          {thread.name}
        </HeaderBar.Title>
      </HeaderBar>

      <Conversation channel={thread} messageId={threadId === thread.id ? messageId : null} isInPanel />
    </section>
  );
};
