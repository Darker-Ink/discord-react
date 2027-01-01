import type { Gif } from '@discord/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getGifOptions } from '@/features/gifs/lib/gifOptions';
import { fromSearch, type ShownGif } from '@/features/gifs/lib/gifs';
import { client } from '@/shared/lib/client';

/** In milliseconds, after the last key. */
const DELAY = 250;

interface Results {
  /** What they are for. Null for the trending ones. */
  query: string | null;

  gifs: ShownGif[];
}

const NO_RESULTS: Results = { query: '', gifs: [] };

/** Finds GIFs. The last results stay until the next ones are there. */
export const useGifSearch = () => {
  const [results, setResults] = useState(NO_RESULTS);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const requestRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const load = useCallback((query: string | null, request: () => Promise<Gif[]>) => {
    const id = ++requestRef.current;

    request()
      .catch((): Gif[] => [])
      .then((gifs) => {
        if (id === requestRef.current) {
          setResults({ query, gifs: gifs.map(fromSearch) });
        }
      });
  }, []);

  const clear = useCallback(() => {
    clearTimeout(timerRef.current);
    requestRef.current += 1;
    setResults(NO_RESULTS);
    setSuggestions([]);
  }, []);

  const search = useCallback(
    (query: string, { isTyping }: { isTyping: boolean }) => {
      clearTimeout(timerRef.current);

      timerRef.current = setTimeout(
        () => load(query, () => client.gifs.search(query, getGifOptions())),
        isTyping ? DELAY : 0,
      );
    },
    [load],
  );

  const loadTrending = useCallback(() => load(null, () => client.gifs.getTrending(getGifOptions())), [load]);

  const loadSuggestions = useCallback((query: string) => {
    client.gifs.getSuggestions(query, { locale: getGifOptions().locale }).then(setSuggestions, () => undefined);
  }, []);

  return { results, suggestions, search, loadTrending, loadSuggestions, clear };
};
