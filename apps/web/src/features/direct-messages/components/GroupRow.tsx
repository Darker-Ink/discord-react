import type { Channel } from '@discord-react/core';
import { Text } from 'discord-mana';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsTyping } from '@/shared/hooks/useIsTyping';
import { PrivateChannelRow } from './PrivateChannelRow';

interface GroupRowProps {
  channel: Channel;
  isSelected: boolean;
  height: number;
}

export const GroupRow = ({ channel, isSelected, height }: GroupRowProps) => {
  const name = useChannelName(channel);
  const recipientIds = channel.recipient_ids ?? [];
  const memberCount = recipientIds.length + 1;
  const members = memberCount === 1 ? '1 Member' : `${memberCount} Members`;

  const isOnline = useClientStore('presences', ({ presences }) => {
    return recipientIds.some((id) => presences[id]?.status === 'online');
  });

  return (
    <PrivateChannelRow
      channel={channel}
      isSelected={isSelected}
      height={height}
      label={`${name}, group message, ${members}`}
      avatar={<GroupAvatar channel={channel} isOnline={isOnline} isTyping={useIsTyping(channel.id)} />}
      name={name}
      subText={
        <Text variant="body-xs/medium" color="none" lineClamp={1}>
          {members}
        </Text>
      }
    />
  );
};
