import { isForum, isThread, type Channel } from '@discord/core';
import { PinsButton } from '@/features/pins';
import { ThreadMoreButton, ThreadsButton } from '@/features/threads';
import { MembersButton } from './MembersButton';
import { NotificationsButton } from './NotificationsButton';

/** The buttons for a server's channel or thread. */
export const ServerToolbar = ({ channel }: { channel: Channel }) => (
  <>
    {!isForum(channel) && <ThreadsButton channelId={channel.id} />}
    <NotificationsButton channel={channel} />
    {!isForum(channel) && <PinsButton channelId={channel.id} />}
    {!channel.thread_metadata?.archived && <MembersButton channel={channel} />}
    {isThread(channel) && <ThreadMoreButton thread={channel} />}
  </>
);
