import { isTextBased, type Channel } from '@discord-react/core';
import { Composer } from '@/features/composer';
import { MessageList } from '@/features/messages';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel } from '@/shared/hooks/useEntities';
import { ChannelHeader } from './ChannelHeader';
import styles from './ChatView.module.css';
import { SidePanel } from './SidePanel';
import { UnsupportedChannel } from './UnsupportedChannel';

interface ChatViewProps {
  channelId: string;

  /** Scrolls to this message. */
  messageId: string | null;
}

interface ChatProps {
  channel: Channel;
  messageId: string | null;
}

const Chat = ({ channel, messageId }: ChatProps) => (
  <main className={styles.chat} aria-label={useChannelName(channel)}>
    <ChannelHeader channel={channel} />

    {isTextBased(channel) ? (
      <div className={styles.body}>
        <div className={styles.conversation}>
          <div className={styles.messages}>
            <MessageList channelId={channel.id} messageId={messageId} />
          </div>

          <Composer channelId={channel.id} />
        </div>

        <SidePanel channel={channel} />
      </div>
    ) : (
      <UnsupportedChannel />
    )}
  </main>
);

/** A channel with its header, messages and input. */
export const ChatView = ({ channelId, messageId }: ChatViewProps) => {
  const channel = useChannel(channelId);

  return channel && <Chat channel={channel} messageId={messageId} />;
};
