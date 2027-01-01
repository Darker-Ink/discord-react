import { isPrivateChannel, type CallStream, type Channel } from '@discord/core';
import { SearchField } from '@/features/search';
import { PrivateToolbar } from './PrivateToolbar';
import { ServerToolbar } from './ServerToolbar';

interface ChannelToolbarProps {
  channel: Channel;

  /** It's over the call of a DM or group. */
  isInCall: boolean;

  /** The large screen of that call. */
  stream: CallStream | null;
}

export const ChannelToolbar = ({ channel, isInCall, stream }: ChannelToolbarProps) => (
  <>
    {isPrivateChannel(channel) ? (
      <PrivateToolbar channel={channel} isInCall={isInCall} stream={stream} />
    ) : (
      <ServerToolbar channel={channel} />
    )}

    <SearchField channelId={channel.id} />
  </>
);
