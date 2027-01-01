import type { Channel, ForumFilter } from '@discord-react/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

const SEARCH_DELAY = 350;

interface Results {
  query: string;
  tagKey: string;
  postIds: string[];
}

/** Searches the posts while the user writes in the bar at the top. Null without something to search for. */
export const usePostSearch = ({ id }: Channel, { tagIds, tagMatch }: ForumFilter, query: string) => {
  const [results, setResults] = useState<Results | null>(null);
  const tagKey = [tagMatch, ...tagIds].join();
  const isCurrent = results?.query === query && results.tagKey === tagKey;

  useEffect(() => {
    if (query === '') {
      return;
    }

    let isOld = false;

    const search = async () => {
      try {
        const { threadIds } = await client.threads.search(id, { name: query, tagIds, tagMatch });

        if (!isOld) {
          setResults({ query, tagKey, postIds: threadIds });
        }
      } catch {
        // The posts stay as they are, like in Discord.
        if (!isOld) {
          setResults(null);
        }
      }
    };

    const timer = setTimeout(() => void search(), SEARCH_DELAY);

    return () => {
      isOld = true;
      clearTimeout(timer);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps -- `tagKey` is what the tags come down to.
  }, [id, query, tagKey]);

  return query === '' ? null : { isLoading: !isCurrent, postIds: isCurrent ? results.postIds : null };
};
