import { useMemo, useRef, useState } from 'react';
import { getDestinationId, searchDestinations, type Destination } from '@/features/message-modals/lib/destinations';
import { getDestinations } from '@/features/message-modals/lib/getDestinations';

/** How many are listed before they search. */
const MAX_SUGGESTIONS = 15;

interface UseDestinationsOptions {
  /** In the order to show them. Everywhere they can send a message when it's left out. */
  destinations?: Destination[];

  initial?: Destination[];

  /** Isn't suggested, but can be searched for. */
  originId?: string;

  /** How many can be picked. */
  limit: number;
}

/** Searching and picking destinations. What was picked comes first once the search is empty again. */
export const useDestinations = ({ destinations, initial = [], originId, limit }: UseDestinationsOptions) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [known] = useState(() => destinations ?? getDestinations());
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(initial);

  /** Only follows `selected` when the query changes, so rows don't jump while they pick. */
  const [pinned, setPinned] = useState(initial);

  const matches = useMemo(() => {
    if (query !== '') {
      return searchDestinations(known, query);
    }

    const pinnedIds = new Set(pinned.map(getDestinationId));

    const suggestions = known.filter((destination) => {
      const id = getDestinationId(destination);

      // People they never talked to can only be searched for.
      const isNew = destination.type === 'user' && !destination.channelId;

      return !isNew && id !== originId && !pinnedIds.has(id);
    });

    return [...pinned, ...suggestions].slice(0, MAX_SUGGESTIONS);
  }, [known, pinned, query, originId]);

  const selectedIds = useMemo(() => new Set(selected.map(getDestinationId)), [selected]);

  const isFull = selected.length >= limit;
  const isSelected = (destination: Destination) => selectedIds.has(getDestinationId(destination));

  const search = (next: string, picked = selected) => {
    if (next !== query) {
      setPinned(picked);
    }

    setQuery(next);
  };

  const toggle = (destination: Destination) => {
    const id = getDestinationId(destination);

    if (selectedIds.has(id)) {
      setSelected(selected.filter((other) => getDestinationId(other) !== id));

      return;
    }

    if (isFull) {
      return;
    }

    const next = [destination, ...selected];

    setSelected(next);

    if (query !== '') {
      search('', next);
      searchRef.current?.focus();
    }
  };

  const searchProps = {
    ref: searchRef,
    autoFocus: true,
    placeholder: 'Search',
    'aria-label': 'Search',
    query,
    onChange: (next: string) => search(next),
    onClear: () => search(''),
  };

  return { searchProps, matches, selected, isSelected, isFull, toggle };
};
