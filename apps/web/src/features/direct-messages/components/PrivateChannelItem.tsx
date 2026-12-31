import { ChannelType, type Channel } from '@discord-react/core';
import { memo } from 'react';
import { useUser } from '@/shared/hooks/useEntities';
import { DirectMessageRow } from './DirectMessageRow';
import { GroupRow } from './GroupRow';

interface PrivateChannelItemProps {
  channel: Channel;
  isSelected: boolean;
  height: number;
}

export const PrivateChannelItem = memo(({ channel, ...props }: PrivateChannelItemProps) => {
  const user = useUser(channel.recipient_ids?.[0]);

  if (channel.type === ChannelType.GroupDM) {
    return <GroupRow channel={channel} {...props} />;
  }

  return user ? <DirectMessageRow channel={channel} user={user} {...props} /> : null;
});

PrivateChannelItem.displayName = 'PrivateChannelItem';
