import type { User } from '@discord/core';
import { getDefaultAvatarURL, Mask } from 'discord-mana';
import { useUser } from '@/shared/hooks/useEntities';
import { useSmallAvatar } from '@/shared/hooks/useSmallAvatar';
import styles from './AvatarPile.module.css';

interface AvatarImageProps {
  src: string;

  /** In pixels. */
  size: number;

  /** Leaves room for the next one. */
  isCut: boolean;
}

const AvatarImage = ({ src, size, isCut }: AvatarImageProps) => {
  const image = <img className={styles.avatar} src={src} width={size} height={size} alt="" />;

  if (!isCut) {
    return image;
  }

  return (
    <Mask
      className={styles.cutAvatar}
      style={{ marginInlineEnd: -size / 4 }}
      mask={Mask.Masks.VOICE_USER_SUMMARY_ITEM}
      width={size}
      height={size}
    >
      {image}
    </Mask>
  );
};

const KnownAvatar = ({ user, ...props }: Omit<AvatarImageProps, 'src'> & { user: User }) => (
  <AvatarImage {...props} src={useSmallAvatar(user)} />
);

interface PersonAvatarProps extends Omit<AvatarImageProps, 'src'> {
  userId: string;
  showsUnknown: boolean;
}

const PersonAvatar = ({ userId, showsUnknown, ...props }: PersonAvatarProps) => {
  const user = useUser(userId);

  if (user) {
    return <KnownAvatar user={user} {...props} />;
  }

  return showsUnknown ? (
    <AvatarImage {...props} src={getDefaultAvatarURL({ id: userId, username: '' }, props.size)} />
  ) : null;
};

interface AvatarPileProps {
  userIds: string[];

  /** In pixels. */
  size: number;

  /** Something comes after the last one, so it's cut too. */
  hasMore?: boolean;

  /** Gives people who aren't loaded yet one of Discord's avatars, instead of leaving them out. */
  showsUnknown?: boolean;
}

/** People's avatars in one line. Each covers a part of the one before. */
export const AvatarPile = ({ userIds, size, hasMore = false, showsUnknown = false }: AvatarPileProps) =>
  userIds.map((userId, index) => (
    <PersonAvatar
      key={userId}
      userId={userId}
      size={size}
      isCut={hasMore || index < userIds.length - 1}
      showsUnknown={showsUnknown}
    />
  ));
