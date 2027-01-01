import { toGameQuery, type GameSearchResult } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** After the last letter, before it asks Discord. */
const SEARCH_DELAY = 300;

const NONE: GameSearchResult[] = [];

/** Searches for a game while the user types. */
export const useGameResults = (text: string) => {
  const query = toGameQuery(text);
  const results = useClientStore('games', ({ searches }) => (query ? searches[query]?.value : undefined));

  useEffect(() => {
    if (!query) {
      return;
    }

    const timer = setTimeout(() => void client.games.search(query), SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [query]);

  return { isSearching: Boolean(query), results: results ?? NONE };
};
