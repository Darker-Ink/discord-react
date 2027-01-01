import { ChannelType, isThread, type Channel } from '@discord-react/core';
import { HeaderBar, HiddenVisually, ThreadIcon, ThreadLockIcon, type HeaderBarIconProps } from 'discord-mana';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import { getChannelTypeName } from '@/features/chat/lib/getChannelTypeName';
import { useGuild } from '@/shared/hooks/useEntities';

/** The icon in front of a channel's name, with its meaning for screen readers. */
export const ChannelTypeIcon = ({ channel }: { channel: Channel }) => {
  const guild = useGuild(channel.guild_id);

  if (isThread(channel)) {
    const isPrivate = channel.type === ChannelType.PrivateThread;

    return (
      <>
        <HeaderBar.ChannelIcon icon={isPrivate ? ThreadLockIcon : ThreadIcon} aria-hidden />
        <HiddenVisually>{getChannelTypeName(channel.type)}</HiddenVisually>
      </>
    );
  }

  if (!guild) {
    return null;
  }

  const { Icon } = getChannelIcon(channel, guild, false);

  return (
    <>
      <HeaderBar.ChannelIcon icon={Icon as HeaderBarIconProps['icon']} aria-hidden />
      <HiddenVisually>{getChannelTypeName(channel.type)}</HiddenVisually>
    </>
  );
};
