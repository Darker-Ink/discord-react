import { isPrivateChannel, isThread, type Channel } from '@discord-react/core';
import { HeaderBar } from 'discord-mana';
import { ChannelTitle } from './ChannelTitle';
import { ChannelTopic } from './ChannelTopic';
import { NotificationsButton } from './NotificationsButton';

/** The bar above the messages. */
export const ChannelHeader = ({ channel }: { channel: Channel }) => (
  <HeaderBar
    aria-label="Channel header"
    keepToastsBelow
    toolbar={!isPrivateChannel(channel) && <NotificationsButton channel={channel} />}
  >
    <ChannelTitle channel={channel} />
    {channel.topic && !isThread(channel) && <ChannelTopic channel={channel} topic={channel.topic} />}
  </HeaderBar>
);
