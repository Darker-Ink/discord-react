import { isThread, type Channel } from '@discord-react/core';
import { HeaderBar } from 'discord-mana';
import { ChannelTitle } from './ChannelTitle';
import { ChannelToolbar } from './ChannelToolbar';
import { ChannelTopic } from './ChannelTopic';

/** The bar above the messages. */
export const ChannelHeader = ({ channel }: { channel: Channel }) => (
  <HeaderBar aria-label="Channel header" keepToastsBelow toolbar={<ChannelToolbar channel={channel} />}>
    <ChannelTitle channel={channel} />
    {channel.topic && !isThread(channel) && <ChannelTopic channel={channel} topic={channel.topic} />}
  </HeaderBar>
);
