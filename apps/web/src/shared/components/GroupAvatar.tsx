import type { Channel } from '@discord/core';
import { Avatar, AvatarSizes, StatusTypes, type APIResolvedUser } from 'discord-mana';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getGroupPictureURL } from '@/shared/lib/groupIcons';
import { GroupFaces } from './GroupFaces';

const SIZES = {
  16: AvatarSizes.SIZE_16,
  20: AvatarSizes.SIZE_20,
  24: AvatarSizes.SIZE_24,
  32: AvatarSizes.SIZE_32,
  80: AvatarSizes.SIZE_80,
};

interface PictureOptions {
  size?: keyof typeof SIZES;

  /** Shows that someone in it is online. */
  isOnline?: boolean;

  isTyping?: boolean;
}

interface GroupPictureProps extends PictureOptions {
  group: { id: string; icon?: string | null };
  people: APIResolvedUser[];
}

export interface GroupAvatarProps extends PictureOptions {
  channel: Channel;
}

/** The icon of a group DM, or two of the people in it. Smaller groups get one of Discord's pictures. */
export const GroupPicture = ({ group, people, size = 32, isOnline = false, isTyping = false }: GroupPictureProps) => {
  const [back, front] = people;

  if (group.icon || !front) {
    return (
      <Avatar
        src={getGroupPictureURL(group, size)}
        size={SIZES[size]}
        status={isOnline || isTyping ? StatusTypes.ONLINE : undefined}
        isTyping={isTyping}
        aria-hidden
      />
    );
  }

  return <GroupFaces back={back} front={front} size={size} isOnline={isOnline} isTyping={isTyping} />;
};

/** `GroupPicture` with the people the client knows. */
export const GroupAvatar = ({ channel, ...options }: GroupAvatarProps) => {
  const people = useRecipients(channel).filter((user) => user !== undefined);

  return <GroupPicture group={channel} people={people} {...options} />;
};
