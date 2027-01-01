import clsx from 'clsx';
import { isForum, type Channel } from '@discord/core';
import { SpaceGateScreen, useSpaceGate } from '@/features/age-checks';
import { DirectCall, useHasCallArea } from '@/features/direct-calls';
import { ForumView } from '@/features/forums';
import { ModViewPanel, useModView } from '@/features/mod-view';
import { useSearchPanel, useThreadsCoverSearch } from '@/features/search';
import { useThreadPanel } from '@/features/threads';
import { useChannelName, useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ChannelHeader } from './ChannelHeader';
import { ChannelThreads } from './ChannelThreads';
import styles from './ChatView.module.css';
import { Conversation } from './Conversation';
import { SidePanel } from './SidePanel';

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

  const gate = useSpaceGate(channel);
  const searchPlace = useSearchPanel(channel);
  const hasThread = useThreadPanel(channel.id) !== undefined && !searchPlace && !gate;
  const hasModView = useModView(channel.guild_id) !== undefined && !hasThread;
  const hasPanel = hasThread || hasModView;

  const hasCall = useHasCallArea(channel);

  useThreadsCoverSearch(channel.id);

  const content = isForum(channel) ? (
    <ForumView forum={channel} />
  ) : (
    <Conversation channel={channel} messageId={messageId} />
  );

  return (
    <>
      <main className={clsx(styles.chat, hasPanel && styles.hasPanel)} aria-label={useChannelName(channel)}>
        {hasCall ? (
          <DirectCall
            channel={channel}
            renderHeader={(stream) => <ChannelHeader channel={channel} isInCall stream={stream} />}
          />
        ) : (
          <ChannelHeader channel={channel} />
        )}

        <div className={styles.body}>
          {gate ? <SpaceGateScreen channel={channel} gate={gate} /> : content}
          <SidePanel channel={channel} isInCall={hasCall} searchPlace={searchPlace} />
        </div>
      </main>

      {hasThread && <ChannelThreads channel={channel} />}
      {hasModView && channel.guild_id && <ModViewPanel guildId={channel.guild_id} />}
    </>
  );
};

/** A channel with its header, messages and input. */
export const ChatView = ({ channelId, messageId }: ChatViewProps) => {
  const channel = useChannel(channelId);

  return channel && <Chat channel={channel} messageId={messageId} />;
};
