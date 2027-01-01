import type { Channel } from '@discord/core';
import { AvatarPile } from '@/shared/components/AvatarPile';
import styles from './ThreadMembers.module.css';

const AVATAR_SIZE = 24;

/** Discord stops counting members of a thread here. */
const MAX_COUNT = 50;

/** Some of the people in a thread, and how many more there are. */
export const ThreadMembers = ({ thread }: { thread: Channel }) => {
  const { member_ids_preview: shownIds = [], member_count: count = 0 } = thread;
  const hiddenCount = count - shownIds.length;
  const moreText = count >= MAX_COUNT ? `${MAX_COUNT}+` : `+${hiddenCount}`;

  if (shownIds.length === 0) {
    return null;
  }

  return (
    <div className={styles.members}>
      <AvatarPile userIds={shownIds} size={AVATAR_SIZE} hasMore={hiddenCount > 0} showsUnknown />
      {hiddenCount > 0 && <div className={styles.more}>{moreText}</div>}
    </div>
  );
};
