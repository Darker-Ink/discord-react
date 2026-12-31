import { isPrivateChannel, type Channel } from '@discord-react/core';
import { SearchField } from '@/features/search';
import { PrivateToolbar } from './PrivateToolbar';
import { ServerToolbar } from './ServerToolbar';

export const ChannelToolbar = ({ channel }: { channel: Channel }) => (
  <>
    {isPrivateChannel(channel) ? <PrivateToolbar channel={channel} /> : <ServerToolbar channel={channel} />}
    <SearchField channelId={channel.id} />
  </>
);
