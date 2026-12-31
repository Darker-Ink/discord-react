import type { User } from '@discord-react/core';
import { Mask, Text, VoiceNormalIcon } from 'discord-mana';
import { useUser } from '@/shared/hooks/useEntities';
import type { VoiceSummaryItem } from '@/features/channel-list/lib/listItems';
import { SMALL_AVATAR_SIZE, useSmallAvatar } from '@/features/channel-list/hooks/useSmallAvatar';
import styles from './VoiceSummary.module.css';

/** The last one is a number when there are more. */
const MAX_AVATARS = 8;

interface SummaryAvatarProps {
  user: User;

  /** Leaves room for the next one. */
  isCut: boolean;
}

const SummaryAvatar = ({ user, isCut }: SummaryAvatarProps) => {
  const image = <img className={styles.avatar} src={useSmallAvatar(user)} alt="" />;

  if (!isCut) {
    return image;
  }

  return (
    <Mask
      className={styles.cutAvatar}
      mask={Mask.Masks.VOICE_USER_SUMMARY_ITEM}
      width={SMALL_AVATAR_SIZE}
      height={SMALL_AVATAR_SIZE}
    >
      {image}
    </Mask>
  );
};

const KnownAvatar = ({ userId, isCut }: { userId: string; isCut: boolean }) => {
  const user = useUser(userId);

  return user ? <SummaryAvatar user={user} isCut={isCut} /> : null;
};

interface VoiceSummaryProps extends VoiceSummaryItem {
  height: number;
}

/** Who is in the voice channels of a closed category. */
export const VoiceSummary = ({ states, height }: VoiceSummaryProps) => {
  const shown = states.length > MAX_AVATARS ? states.slice(0, MAX_AVATARS - 1) : states;
  const hiddenCount = states.length - shown.length;

  return (
    <li className={styles.row} style={{ height }}>
      <VoiceNormalIcon className={styles.icon} size="refresh_sm" color="currentColor" />

      {shown.map((state, index) => (
        <KnownAvatar key={state.user_id} userId={state.user_id} isCut={index < states.length - 1} />
      ))}

      {hiddenCount > 0 && (
        <Text className={styles.more} variant="body-xs/semibold" color="none">
          +{hiddenCount}
        </Text>
      )}
    </li>
  );
};
