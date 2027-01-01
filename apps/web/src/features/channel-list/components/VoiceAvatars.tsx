import type { User, VoiceState } from '@discord/core';
import { Mask } from 'discord-mana';
import { useUser } from '@/shared/hooks/useEntities';
import { useSmallAvatar } from '@/features/channel-list/hooks/useSmallAvatar';
import styles from './VoiceAvatars.module.css';

interface AvatarProps {
  /** In pixels. */
  size: number;

  /** Leaves room for the next one. */
  isCut: boolean;
}

const KnownAvatar = ({ user, size, isCut }: AvatarProps & { user: User }) => {
  const image = <img className={styles.avatar} src={useSmallAvatar(user)} width={size} height={size} alt="" />;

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

const VoiceAvatar = ({ userId, ...props }: AvatarProps & { userId: string }) => {
  const user = useUser(userId);

  return user ? <KnownAvatar user={user} {...props} /> : null;
};

interface VoiceAvatarsProps {
  states: VoiceState[];
  size: number;

  /** Something comes after the last one, so it's cut too. */
  hasMore?: boolean;
}

/** People in voice channels, in one line. Each covers a part of the one before. */
export const VoiceAvatars = ({ states, size, hasMore = false }: VoiceAvatarsProps) =>
  states.map(({ user_id: userId }, index) => (
    <VoiceAvatar key={userId} userId={userId} size={size} isCut={hasMore || index < states.length - 1} />
  ));
