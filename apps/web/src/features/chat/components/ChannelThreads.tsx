import { isForum, type Channel } from '@discord/core';
import { NewThread, ThreadPanelFrame, useThreadPanel } from '@/features/threads';
import { useChannel } from '@/shared/hooks/useEntities';
import { ThreadPanel } from './ThreadPanel';

/** What's open next to a channel: one of its threads, or the form for a new one. */
export const ChannelThreads = ({ channel }: { channel: Channel }) => {
  const panel = useThreadPanel(channel.id);
  const thread = useChannel(panel?.type === 'thread' ? panel.threadId : null);

  if (panel?.type === 'new') {
    return (
      <ThreadPanelFrame>
        <NewThread key={panel.messageId} channel={channel} messageId={panel.messageId} />
      </ThreadPanelFrame>
    );
  }

  return (
    thread && (
      <ThreadPanelFrame kind={isForum(channel) ? 'post' : 'thread'}>
        <ThreadPanel key={thread.id} thread={thread} />
      </ThreadPanelFrame>
    )
  );
};
