import { isForum, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { GroupIcon, Heading, Text } from 'discord-mana';
import stars from '@/features/member-list/assets/stars.svg';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './NoThreadMembers.module.css';

/** When everyone has left a thread. */
export const NoThreadMembers = ({ thread }: { thread: Channel }) => {
  const parent = useChannel(thread.parent_id);
  const isPost = parent !== undefined && isForum(parent);

  return (
    <div className={styles.empty}>
      <Text variant="body-sm/medium" color="interactive-text-default" className={styles.label}>
        {intl.string(t.MEMBERS)}
      </Text>

      <div className={styles.picture}>
        <div className={styles.icon}>
          <GroupIcon size="lg" color="currentColor" />
        </div>

        <img className={styles.stars} src={stars} alt="" width={104} height={80} />
      </div>

      <Heading variant="heading-sm/semibold">
        {intl.string(isPost ? t.FORUM_POST_MEMBER_LIST_EMPTY_STATE_HEADER : t.THREAD_MEMBER_LIST_EMPTY_STATE_HEADER)}
      </Heading>

      <Text variant="body-sm/normal" color="text-default" className={styles.tip}>
        {intl.string(t.THREAD_MEMBER_LIST_EMPTY_STATE_SUBTEXT)}
      </Text>
    </div>
  );
};
