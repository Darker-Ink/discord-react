import { isForum, isThread, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { HeaderBar } from 'discord-mana';
import { ChannelTitle } from './ChannelTitle';
import { ChannelToolbar } from './ChannelToolbar';
import { ChannelTopic } from './ChannelTopic';

/** The bar above the messages. */
export const ChannelHeader = ({ channel }: { channel: Channel }) => (
  <HeaderBar
    aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
    keepToastsBelow
    toolbar={<ChannelToolbar channel={channel} />}
  >
    <ChannelTitle channel={channel} />

    {channel.topic && !isThread(channel) && !isForum(channel) && (
      <ChannelTopic channel={channel} topic={channel.topic} />
    )}
  </HeaderBar>
);
