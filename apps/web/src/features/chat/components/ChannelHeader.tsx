import { isForum, isThread, type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeaderBar } from 'discord-mana';
import { ChannelTitle } from './ChannelTitle';
import { ChannelToolbar } from './ChannelToolbar';
import { ChannelTopic } from './ChannelTopic';

interface ChannelHeaderProps {
  channel: Channel;

  /** It's over the call of a DM or group. */
  isInCall?: boolean;

  /** The large screen of that call. */
  stream?: CallStream | null;
}

/** The bar above the messages. */
export const ChannelHeader = ({ channel, isInCall = false, stream = null }: ChannelHeaderProps) => (
  <HeaderBar
    aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
    keepToastsBelow
    transparent={isInCall}
    toolbar={<ChannelToolbar channel={channel} isInCall={isInCall} stream={stream} />}
  >
    <ChannelTitle channel={channel} />

    {channel.topic && !isThread(channel) && !isForum(channel) && (
      <ChannelTopic channel={channel} topic={channel.topic} />
    )}
  </HeaderBar>
);
