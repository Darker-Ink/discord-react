import clsx from 'clsx';
import { isTextBased, type Channel } from '@discord-react/core';
import { useThreadPanel } from '@/features/threads';
import { useChannelName, useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ChannelHeader } from './ChannelHeader';
import { ChannelThreads } from './ChannelThreads';
import styles from './ChatView.module.css';
import { Conversation } from './Conversation';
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

const Chat = ({ channel, messageId }: ChatProps) => {
  usePageTitle({
    location: useGuild(channel.guild_id)?.name,
    subsection: useFormattedChannelName(channel),
  });

  const hasPanel = useThreadPanel(channel.id) !== undefined;

  return (
    <>
      <main className={clsx(styles.chat, hasPanel && styles.hasPanel)} aria-label={useChannelName(channel)}>
        <ChannelHeader channel={channel} />

        {isTextBased(channel) ? (
          <div className={styles.body}>
            <Conversation channel={channel} messageId={messageId} />
            <SidePanel channel={channel} />
          </div>
        ) : (
          <UnsupportedChannel />
        )}
      </main>

      <ChannelThreads channel={channel} />
    </>
  );
};

/** A channel with its header, messages and input. */
export const ChatView = ({ channelId, messageId }: ChatViewProps) => {
  const channel = useChannel(channelId);

  return channel && <Chat channel={channel} messageId={messageId} />;
};
