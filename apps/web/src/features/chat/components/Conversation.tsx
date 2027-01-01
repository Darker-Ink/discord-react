import type { Channel } from '@discord-react/core';
import { Composer, useFileDrop } from '@/features/composer';
import { MessageList } from '@/features/messages';
import styles from './Conversation.module.css';

interface ConversationProps {
  channel: Channel;

  /** Scrolls to this message. */
  messageId: string | null;
}

/** The messages of a channel and its input. */
export const Conversation = ({ channel, messageId }: ConversationProps) => (
  <div className={styles.conversation} {...useFileDrop(channel)}>
    <div className={styles.messages}>
      <MessageList channelId={channel.id} messageId={messageId} />
    </div>

    <Composer channelId={channel.id} />
  </div>
);
