import { Text, VoiceNormalIcon } from 'discord-mana';
import { AvatarPile } from '@/shared/components/AvatarPile';
import { SMALL_AVATAR_SIZE } from '@/shared/hooks/useSmallAvatar';
import type { VoiceSummaryItem } from '@/features/channel-list/lib/listItems';
import styles from './VoiceSummary.module.css';

/** The last one is a number when there are more. */
const MAX_AVATARS = 8;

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
      <AvatarPile userIds={shown.map(({ user_id: id }) => id)} size={SMALL_AVATAR_SIZE} hasMore={hiddenCount > 0} />

      {hiddenCount > 0 && (
        <Text className={styles.more} variant="body-xs/semibold" color="none">
          +{hiddenCount}
        </Text>
      )}
    </li>
  );
};
