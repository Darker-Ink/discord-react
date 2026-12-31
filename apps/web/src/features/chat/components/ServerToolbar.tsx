import { isThread, type Channel } from '@discord-react/core';
import { HeaderBar, MoreHorizontalIcon } from 'discord-mana';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { PinsButton } from '@/features/pins';
import { ThreadsButton } from '@/features/threads';
import { MembersButton } from './MembersButton';
import { NotificationsButton } from './NotificationsButton';

/** The buttons for a server's channel or thread. */
export const ServerToolbar = ({ channel }: { channel: Channel }) => (
  <>
    <ThreadsButton channelId={channel.id} />
    <NotificationsButton channel={channel} />
    <PinsButton channelId={channel.id} />
    <MembersButton />
    {isThread(channel) && <HeaderBar.Icon icon={MoreHorizontalIcon} tooltip="More" onClick={notBuiltYet} />}
  </>
);
