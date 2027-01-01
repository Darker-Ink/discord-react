import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { reopenThread, unlockThread } from '@/features/threads/lib/threadActions';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './ThreadNotice.module.css';

/** Says that only moderators can write in a thread, with a way for them to change that. */
export const ThreadNotice = ({ thread }: { thread: Channel }) => {
  const { id, thread_metadata: metadata } = thread;
  const isPost = useIsPost(thread);
  const isModerator = usePermissions(id).can(Permissions.ManageThreads);

  if (!metadata?.locked) {
    return null;
  }

  const closedText = isPost ? t.FORUM_POST_HEADER_NOTICE_LOCKED : t.THREAD_HEADER_NOTICE_LOCKED;
  const openText = isPost ? t.FORUM_POST_HEADER_NOTICE_ACTIVE_LOCKED : t.THREAD_HEADER_NOTICE_ACTIVE_LOCKED;
  const { archived: isClosed } = metadata;

  return (
    <div className={styles.notice}>
      <Text className={styles.text} variant="body-sm/normal" color="text-default">
        {intl.string(isClosed ? closedText : openText)}
      </Text>

      {isModerator && (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(isClosed ? t.UNARCHIVE : t.UNLOCK)}
          onClick={() => void (isClosed ? reopenThread(id) : unlockThread(id))}
        />
      )}
    </div>
  );
};
