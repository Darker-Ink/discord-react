import { isForum, isThread, type Channel } from '@discord/core';
import { PinsButton } from '@/features/pins';
import { useIsPreviewing } from '@/features/previews/hooks/useIsPreviewing';
import { ThreadMoreButton, ThreadsButton } from '@/features/threads';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { MembersButton } from './MembersButton';
import { NotificationsButton } from './NotificationsButton';

/** The buttons for a server's channel or thread. */
export const ServerToolbar = ({ channel }: { channel: Channel }) => {
  const isPost = useIsPost(channel);
  const isPreviewing = useIsPreviewing(channel.guild_id);

  return (
    <>
      {!isForum(channel) && !isPost && <ThreadsButton channelId={channel.id} />}
      {!isPreviewing && <NotificationsButton channel={channel} />}
      {!isForum(channel) && <PinsButton channelId={channel.id} />}
      {!channel.thread_metadata?.archived && <MembersButton channel={channel} />}
      {isThread(channel) && <ThreadMoreButton thread={channel} />}
    </>
  );
};
