import { Text } from 'discord-mana';
import { SMALL_AVATAR_SIZE } from '@/shared/hooks/useSmallAvatar';
import { AvatarPile } from './AvatarPile';
import styles from './LimitedAvatarPile.module.css';

interface LimitedAvatarPileProps {
  userIds: string[];

  /** The last one is a number when there are more. */
  max: number;
}

/** People's avatars in one line, and how many more there are. */
export const LimitedAvatarPile = ({ userIds, max }: LimitedAvatarPileProps) => {
  const shownIds = userIds.length > max ? userIds.slice(0, max - 1) : userIds;
  const hiddenCount = userIds.length - shownIds.length;

  return (
    <>
      <AvatarPile userIds={shownIds} size={SMALL_AVATAR_SIZE} hasMore={hiddenCount > 0} />

      {hiddenCount > 0 && (
        <Text className={styles.more} variant="body-xs/semibold" color="none">
          +{hiddenCount}
        </Text>
      )}
    </>
  );
};
