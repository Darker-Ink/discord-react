import { Avatar, GuildIcon, MaskIDs, Mask, getDefaultAvatarURL } from 'discord-mana';
import type { ChannelDestination, Destination } from '@/features/message-modals/lib/destinations';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import styles from './DestinationIcon.module.css';

const ChannelDestinationIcon = ({ channel, guild }: ChannelDestination) => (
  <div className={styles.channel}>
    {guild && (
      <Mask mask={MaskIDs.GUILD_ICON_WITH_CHANNEL_TYPE} width={24} height={24}>
        <GuildIcon className={styles.guild} size="Smaller" guild={guild} />
      </Mask>
    )}

    <ChannelIcon className={styles.type} channel={channel} size="custom" width={12} height={12} />
  </div>
);

export const DestinationIcon = ({ destination }: { destination: Destination }) => {
  switch (destination.type) {
    case 'user':
      return (
        <Avatar
          aria-hidden
          size="SIZE_32"
          src={getDefaultAvatarURL(destination.user, 32)}
          status={destination.status}
        />
      );

    case 'group':
      return <GroupAvatar group={destination.channel} recipients={destination.recipients} />;

    case 'channel':
      return <ChannelDestinationIcon {...destination} />;
  }
};
