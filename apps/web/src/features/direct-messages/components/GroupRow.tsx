import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import { getGroupLabel } from '@/features/direct-messages/lib/rowLabels';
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
  const members = intl.formatToPlainString(t.MEMBERS_HEADER, { members: recipientIds.length + 1 });

  const isOnline = useClientStore('presences', ({ presences }) => {
    return recipientIds.some((id) => presences[id]?.status === 'online');
  });

  return (
    <PrivateChannelRow
      channel={channel}
      isSelected={isSelected}
      height={height}
      getLabel={(state) => getGroupLabel({ name, members }, state)}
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
