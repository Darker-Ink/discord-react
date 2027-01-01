import { isThread, type Channel } from '@discord/core';
import { Composer, useFileDrop } from '@/features/composer';
import { MessageList } from '@/features/messages';
import styles from './Conversation.module.css';
import { ThreadNotice } from './ThreadNotice';

interface ConversationProps {
  channel: Channel;

  /** Scrolls to this message. */
  messageId: string | null;

  isInPanel?: boolean;

  /** Shows only what's written, and nothing to write with. */
  isPage?: boolean;
}

/** The messages of a channel and its input. */
export const Conversation = ({ channel, messageId, isInPanel, isPage = false }: ConversationProps) => (
  <div className={styles.conversation} {...useFileDrop(channel)}>
    {isThread(channel) && <ThreadNotice thread={channel} />}

    <div className={styles.messages}>
      <MessageList channelId={channel.id} messageId={messageId} isPage={isPage} />
    </div>

    {!isPage && <Composer channelId={channel.id} isInPanel={isInPanel} />}
  </div>
);
