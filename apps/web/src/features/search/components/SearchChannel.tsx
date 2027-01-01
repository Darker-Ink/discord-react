import { ChannelType, type Channel } from '@discord/core';
import { Avatar, AvatarSizes, Text, type IconSize } from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useUser } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';
import { getSearchName } from '@/features/search/lib/searchableChannels';
import styles from './SearchChannel.module.css';

interface SearchChannelIconProps {
  channel: Channel;
  size: IconSize;
  avatarSize?: 16 | 20;
  className?: string;
}

/** The icon of a channel, or the picture of who the DM is with. */
export const SearchChannelIcon = ({ channel, size, avatarSize = 16, className }: SearchChannelIconProps) => {
  const recipient = useUser(channel.recipient_ids?.[0]);
  const pictureSize = avatarSize === 16 ? AvatarSizes.SIZE_16 : AvatarSizes.SIZE_20;

  if (channel.type === ChannelType.DM) {
    return (
      recipient && (
        <Avatar
          className={styles.picture}
          src={getAvatarURL(recipient, null, { size: avatarSize })}
          size={pictureSize}
          aria-hidden
        />
      )
    );
  }

  if (channel.type === ChannelType.GroupDM) {
    return (
      <Avatar className={styles.picture} src={getGroupPictureURL(channel, avatarSize)} size={pictureSize} aria-hidden />
    );
  }

  return <ChannelIcon channel={channel} size={size} className={className} />;
};

export const SearchChannelName = ({ channel }: { channel: Channel }) => (
  <Text className={styles.name} variant="body-sm/semibold" color="text-strong">
    {getSearchName(channel)}
  </Text>
);

/** A channel the way it's called in a search. */
export const SearchChannel = ({ channel }: { channel: Channel }) => (
  <span className={styles.channel}>
    <SearchChannelIcon channel={channel} size="xs" className={styles.icon} />
    <SearchChannelName channel={channel} />
  </span>
);
