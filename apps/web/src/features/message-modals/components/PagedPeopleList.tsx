import type { ReactNode, UIEvent } from 'react';
import { ScrollerThin, Spinner, type APIUser } from 'discord-mana';
import { usePagedPeople, type LoadPeople } from '@/features/message-modals/hooks/usePagedPeople';
import styles from './PagedPeopleList.module.css';

/** The height of a row. It loads more once the end is this close. */
const LOAD_DISTANCE = 52;

/** Changes who is shown, without asking Discord. */
export interface PersonInList {
  remove: () => void;

  /** Undoes `remove`. */
  restore: () => void;
}

interface PagedPeopleListProps {
  load: LoadPeople;
  renderPerson: (user: APIUser, inList: PersonInList) => ReactNode;
  className?: string;
}

export const PagedPeopleList = ({ load, renderPerson, className }: PagedPeopleListProps) => {
  const { people, hasMore, loadMore, add, remove } = usePagedPeople(load);

  const handleScroll = ({ currentTarget }: UIEvent<HTMLElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = currentTarget;

    if (scrollTop + clientHeight >= scrollHeight - LOAD_DISTANCE) {
      void loadMore();
    }
  };

  return (
    <ScrollerThin fade className={`${styles.list} ${className ?? ''}`} onScroll={handleScroll}>
      {people.map((user) => renderPerson(user, { remove: () => remove(user.id), restore: () => add(user) }))}
      {hasMore && <Spinner className={styles.spinner} />}
    </ScrollerThin>
  );
};
