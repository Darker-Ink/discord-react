import { isForum, isThread, type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { layout } from '@discord/settings';
import { HeaderBar } from 'discord-mana';
import { ChannelTitle } from './ChannelTitle';
import { ChannelToolbar } from './ChannelToolbar';
import { ChannelTopic } from './ChannelTopic';
import { FavoriteServer, JumpButton } from './FavoriteServer';
import { FollowButton } from './FollowButton';

interface ChannelHeaderProps {
  channel: Channel;

  /** It's over the call of a DM or group. */
  isInCall?: boolean;

  /** The large screen of that call. */
  stream?: CallStream | null;
}

/** The bar above the messages. */
export const ChannelHeader = ({ channel, isInCall = false, stream = null }: ChannelHeaderProps) => {
  const hasTopic = layout.use('channelTopics') && !isThread(channel) && !isForum(channel);

  return (
    <HeaderBar
      aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
      keepToastsBelow
      transparent={isInCall}
      toolbar={<ChannelToolbar channel={channel} isInCall={isInCall} stream={stream} />}
    >
      <FavoriteServer channel={channel} />
      <ChannelTitle channel={channel} />
      <JumpButton channel={channel} />
      {hasTopic && channel.topic && <ChannelTopic channel={channel} topic={channel.topic} />}
      <FollowButton channel={channel} />
    </HeaderBar>
  );
};
