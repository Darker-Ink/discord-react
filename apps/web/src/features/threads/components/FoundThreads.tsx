import { AdvancedScrollerThin, Spinner } from 'discord-mana';
import { useThreadSearch } from '@/features/threads/hooks/useThreadSearch';
import { NoThreads } from './NoThreads';
import type { ThreadListProps } from './ThreadList';
import styles from './ThreadList.module.css';
import { ThreadCard } from './ThreadCard';

/** The threads with a name that was searched for. */
export const FoundThreads = ({ channelId, name, onOpen, onCreate }: ThreadListProps & { name: string }) => {
  const { threadIds, status } = useThreadSearch(channelId, { name });

  if (threadIds.length === 0) {
    return status === 'loading' ? <Spinner className={styles.loading} /> : <NoThreads onCreate={onCreate} />;
  }

  return (
    <AdvancedScrollerThin className={styles.found} fade>
      {threadIds.map((id) => (
        <ThreadCard key={id} threadId={id} onOpen={onOpen} />
      ))}
    </AdvancedScrollerThin>
  );
};
