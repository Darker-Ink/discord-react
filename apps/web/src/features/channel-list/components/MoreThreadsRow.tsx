import { getSnowflakeTime, type Channel } from '@discord/core';
import { AvatarSizes, Clickable, formatTimeAgo, getDefaultAvatarURL, Text, useMessageI18n } from 'discord-mana';
import { openThread } from '@/features/threads';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import styles from './MoreThreadsPopout.module.css';

/** In place of someone whose account isn't known. */
const NOBODY = { id: '0', username: '' };

interface MoreThreadsRowProps {
  thread: Channel;
  onOpen: () => void;
}

/** Who made a thread, its name and when it was last used. */
export const MoreThreadsRow = ({ thread, onOpen }: MoreThreadsRowProps) => {
  const { id, name, owner_id: ownerId } = thread;
  const owner = useUser(ownerId);
  const isPost = useIsPost(thread);
  const latestId = useClientStore('readStates', ({ readStates }) => readStates.get(id)?.latestId ?? id);
  const time = formatTimeAgo(getSnowflakeTime(latestId), undefined, useMessageI18n());

  return (
    <Clickable
      className={styles.row}
      onClick={({ shiftKey }) => {
        onOpen();

        // Threads open in place of their channel without shift, and posts with it.
        openThread(thread, { isFullView: isPost ? shiftKey : !shiftKey });
      }}
    >
      {owner ? (
        <UserAvatar className={styles.icon} user={owner} size={AvatarSizes.SIZE_16} />
      ) : (
        <img className={styles.icon} src={getDefaultAvatarURL(NOBODY, 16)} alt="" />
      )}

      <div className={styles.label}>
        <Text className={styles.name} variant="body-sm/normal" color="none">
          {name}
        </Text>

        <Text variant="body-sm/normal" color="text-muted">
          •
        </Text>

        <Text className={styles.time} variant="body-sm/normal" color="text-muted">
          {time}
        </Text>
      </div>
    </Clickable>
  );
};
