import type { Channel } from '@discord-react/core';
import { Text } from 'discord-mana';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { PrivateChannelRow } from './PrivateChannelRow';

interface GroupRowProps {
  channel: Channel;
  isSelected: boolean;
  height: number;
}

export const GroupRow = ({ channel, isSelected, height }: GroupRowProps) => {
  const name = useChannelName(channel);
  const memberCount = (channel.recipient_ids?.length ?? 0) + 1;
  const members = memberCount === 1 ? '1 Member' : `${memberCount} Members`;

  return (
    <PrivateChannelRow
      channel={channel}
      isSelected={isSelected}
      height={height}
      label={`${name}, group message, ${members}`}
      avatar={<GroupAvatar channel={channel} />}
      name={name}
      subText={
        <Text variant="body-xs/medium" color="none" lineClamp={1}>
          {members}
        </Text>
      }
    />
  );
};
