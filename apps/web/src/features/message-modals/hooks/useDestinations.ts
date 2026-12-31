import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { getDestinationId, searchDestinations, type Destination } from '@/features/message-modals/lib/destinations';

interface UseDestinationsOptions {
  destinations: Destination[];
  initial?: Destination[];

  /** How many can be picked. */
  limit: number;

  /** Leaves out the ones that can't be picked. */
  canPick?: (destination: Destination) => boolean;
}

/** Searching and picking destinations. The last one picked comes first. */
export const useDestinations = ({ destinations, initial = [], limit, canPick }: UseDestinationsOptions) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(initial);

  const matches = useMemo(() => searchDestinations(destinations, query), [destinations, query]);
  const selectedIds = useMemo(() => new Set(selected.map(getDestinationId)), [selected]);

  const isFull = selected.length >= limit;
  const isSelected = (destination: Destination) => selectedIds.has(getDestinationId(destination));

  const toggle = (destination: Destination) => {
    const id = getDestinationId(destination);

    if (selectedIds.has(id)) {
      setSelected(selected.filter((other) => getDestinationId(other) !== id));
    } else if (!isFull) {
      setSelected([destination, ...selected]);
      setQuery('');
    }

    searchRef.current?.focus();
  };

  /** Enter picks the first match. */
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || query === '') {
      return;
    }

    event.preventDefault();

    const first = matches.find((destination) => canPick?.(destination) ?? true);

    if (first) {
      toggle(first);
    }
  };

  const searchProps = {
    ref: searchRef,
    autoFocus: true,
    query,
    onChange: setQuery,
    onClear: () => setQuery(''),
    onKeyDown: handleKeyDown,
  };

  return { searchProps, matches, selected, isSelected, isFull, toggle };
};
