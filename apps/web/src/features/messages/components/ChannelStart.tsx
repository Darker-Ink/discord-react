import { isPrivateChannel, isThread, type Channel } from '@discord-react/core';
import { ChannelWelcome, Markdown, ThreadWelcome } from 'discord-mana';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import { PrivateChannelStart } from './PrivateChannelStart';

const ThreadStart = ({ channel }: { channel: Channel }) => {
  const owner = useUser(channel.owner_id);
  const member = useMember(channel.guild_id, channel.owner_id);

  return <ThreadWelcome channel={channel} startedBy={owner && getDisplayName(owner, member)} />;
};

/** Above the first message of a channel. */
export const ChannelStart = ({ channel }: { channel: Channel }) => {
  if (isPrivateChannel(channel)) {
    return <PrivateChannelStart channel={channel} />;
  }

  if (isThread(channel)) {
    return <ThreadStart channel={channel} />;
  }

  return <ChannelWelcome channel={channel} renderTopic={(topic) => <Markdown content={topic} preset="message" />} />;
};
