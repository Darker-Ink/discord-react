import { ChannelType, type Channel } from '@discord/core';
import { Avatar, AvatarSizes } from 'discord-mana';
import { useUser } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';

const SIZES = { 40: AvatarSizes.SIZE_40, 80: AvatarSizes.SIZE_80 };

/** On screens with more pixels. */
const PICTURE_SIZE = 128;

interface CallPictureProps {
  channel: Channel;
  size: keyof typeof SIZES;
}

/** The one the user has a DM with, or the picture of the group. */
export const CallPicture = ({ channel, size }: CallPictureProps) => {
  const user = useUser(channel.type === ChannelType.DM ? channel.recipient_ids?.[0] : undefined);

  const src = user
    ? getAvatarURL(user, null, { size: PICTURE_SIZE, animate: true })
    : getGroupPictureURL(channel, PICTURE_SIZE);

  return <Avatar src={src} size={SIZES[size]} aria-hidden />;
};
