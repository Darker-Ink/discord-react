import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { APIUser } from 'discord-mana';
import type { PeoplePage } from '@/features/message-modals/lib/people';

export type LoadPeople = (after?: string) => Promise<PeoplePage>;

/** Loads the first page right away. Give the component another `key` to start over with other people. */
export const usePagedPeople = (load: LoadPeople) => {
  const [people, setPeople] = useState<APIUser[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const isLoading = useRef(false);

  const loadMore = async () => {
    if (isLoading.current || !hasMore) {
      return;
    }

    isLoading.current = true;

    try {
      const page = await load(people.at(-1)?.id);

      setPeople((loaded) => {
        const known = new Set(loaded.map(({ id }) => id));

        return [...loaded, ...page.people.filter(({ id }) => !known.has(id))];
      });

      setHasMore(page.hasMore);
      isLoading.current = false;
    } catch {
      // Discord goes on loading when it failed, without asking again.
    }
  };

  const loadFirst = useEffectEvent(loadMore);

  useEffect(() => {
    // Nothing changes before the request is done.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFirst();
  }, []);

  const add = (user: APIUser) => setPeople((loaded) => [...loaded, user]);
  const remove = (userId: string) => setPeople((loaded) => loaded.filter(({ id }) => id !== userId));

  return { people, hasMore, loadMore, add, remove };
};
