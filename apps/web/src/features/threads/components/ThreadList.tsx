import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ListThin, Spinner, type ListScrollerHandle } from 'discord-mana';
import { useRef } from 'react';
import { useActiveThreads } from '@/features/threads/hooks/useActiveThreads';
import { useThreadSearch } from '@/features/threads/hooks/useThreadSearch';
import { useChannel } from '@/shared/hooks/useEntities';
import { NoThreads } from './NoThreads';
import styles from './ThreadList.module.css';
import { ThreadCard } from './ThreadCard';

const ROW_HEIGHT = 80;
const FIRST_TITLE_HEIGHT = 32;

/** The other titles have more space above them. */
const TITLE_HEIGHT = 40;

/** How close to the end the next page loads. */
const LOAD_DISTANCE = 200;

export interface ThreadListProps {
  channelId: string;
  onOpen: (thread: Channel, isInPanel: boolean) => void;

  /** Missing when the user can't. */
  onCreate?: () => void;
}

/** The active threads of a channel, then the older ones. */
export const ThreadList = ({ channelId, onOpen, onCreate }: ThreadListProps) => {
  const listRef = useRef<ListScrollerHandle>(null);
  const guildId = useChannel(channelId)?.guild_id ?? '';
  const { joined, others } = useActiveThreads({ guildId, channelId });
  const { threadIds, status, loadMore } = useThreadSearch(channelId, { isArchived: true });

  const sections = [
    {
      title: intl.formatToPlainString(t.THREAD_BROWSER_JOINED_HEADER, { count: joined.length }),
      ids: joined.map(({ id }) => id),
    },
    {
      title: intl.formatToPlainString(t.THREAD_BROWSER_OTHER_HEADER, { count: others.length }),
      ids: others.map(({ id }) => id),
    },
    { title: intl.string(t.THREAD_BROWSER_ARCHIVED_HEADER), ids: threadIds },
  ].filter(({ ids }) => ids.length > 0);

  if (sections.length === 0) {
    return status === 'loading' ? <Spinner className={styles.loading} /> : <NoThreads onCreate={onCreate} />;
  }

  const handleScroll = () => {
    const { scrollTop = 0, scrollHeight = 0, offsetHeight = 0 } = listRef.current?.getScrollerState() ?? {};

    if (scrollHeight - scrollTop - offsetHeight < LOAD_DISTANCE) {
      loadMore();
    }
  };

  return (
    <ListThin
      ref={listRef}
      className={styles.list}
      fade
      sections={sections.map(({ ids }) => ids.length)}
      sectionHeight={(section) => (section === 0 ? FIRST_TITLE_HEIGHT : TITLE_HEIGHT)}
      rowHeight={ROW_HEIGHT}
      onScroll={handleScroll}
      renderSection={({ section }) => (
        <h2 key={`title-${section}`} className={styles.title}>
          {sections[section]?.title}
        </h2>
      )}
      renderRow={({ section, row }) => {
        const threadId = sections[section]?.ids[row];

        return threadId && <ThreadCard key={threadId} threadId={threadId} onOpen={onOpen} />;
      }}
    />
  );
};
