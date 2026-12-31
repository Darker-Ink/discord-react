import type { Channel } from '@discord-react/core';
import { Avatar, AvatarSizes, GroupIcon, StatusTypes, type APIResolvedUser } from 'discord-mana';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getGroupIconURL } from '@/shared/lib/cdn';
import styles from './GroupAvatar.module.css';
import { GroupFaces } from './GroupFaces';

const SIZES = { 24: AvatarSizes.SIZE_24, 32: AvatarSizes.SIZE_32, 80: AvatarSizes.SIZE_80 };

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

/** The icon of a group DM, or two of the people in it. */
export const GroupPicture = ({ group, people, size = 32, isOnline = false, isTyping = false }: GroupPictureProps) => {
  const [back, front] = people;
  const icon = getGroupIconURL(group, size * 2);

  if (icon) {
    return (
      <Avatar
        src={icon}
        size={SIZES[size]}
        status={isOnline || isTyping ? StatusTypes.ONLINE : undefined}
        isTyping={isTyping}
        aria-hidden
      />
    );
  }

  if (!back || !front) {
    return (
      <div className={styles.icon} style={{ width: size, height: size }}>
        <GroupIcon size="xs" color="currentColor" />
      </div>
    );
  }

  return <GroupFaces back={back} front={front} size={size} isOnline={isOnline} isTyping={isTyping} />;
};

/** `GroupPicture` with the people the client knows. */
export const GroupAvatar = ({ channel, ...options }: GroupAvatarProps) => {
  const people = useRecipients(channel).filter((user) => user !== undefined);

  return <GroupPicture group={channel} people={people} {...options} />;
};
