import { ChannelType, isThread, type Channel } from '@discord-react/core';
import { DirectMessageTitle } from './DirectMessageTitle';
import { GroupTitle } from './GroupTitle';
import { GuildChannelTitle } from './GuildChannelTitle';
import { ThreadTitle } from './ThreadTitle';

export const ChannelTitle = ({ channel }: { channel: Channel }) => {
  if (channel.type === ChannelType.DM) {
    return <DirectMessageTitle channel={channel} />;
  }

  if (channel.type === ChannelType.GroupDM) {
    return <GroupTitle channel={channel} />;
  }

  return isThread(channel) ? <ThreadTitle channel={channel} /> : <GuildChannelTitle channel={channel} />;
};
