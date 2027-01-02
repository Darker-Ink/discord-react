import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getDestinationId, getDestinationName, type Destination } from '@/features/message-modals/lib/destinations';
import { getDestinations } from '@/features/message-modals/lib/getDestinations';
import { isOfType, parseSearch, searchDestinations } from '@/features/message-modals/lib/searchDestinations';
import { useFrequentKeys } from '@/shared/hooks/useFrequentKeys';
import { getRecentChannels } from '@/shared/lib/recentChannels';

/** How many are listed before they search. */
const MAX_SUGGESTIONS = 15;

interface UseDestinationsOptions {
  /** In the order to show them. Without it it's everywhere they can write. */
  destinations?: Destination[];

  /** Only lists where they were lately before they search. Without `destinations` it's always like that. */
  onlySuggestsRecent?: boolean;

  initial?: Destination[];

  /** Isn't suggested, but can be searched for. */
  originId?: string;

  /** How many can be picked. */
  limit: number;

  /** Picking somewhere starts a new search. On unless it's turned off. */
  clearsSearch?: boolean;
}

type PickedMessage = typeof t.A11Y_FORWARD_RECIPIENT_ADDED | typeof t.A11Y_FORWARD_RECIPIENT_REMOVED;

const announce = (message: PickedMessage, destination: Destination, count: number) => {
  AccessibilityAnnouncer.announce(
    intl.formatToPlainString(message, { name: getDestinationName(destination), count }),
    'polite',
  );
};

const isIn = (destination: Destination, channelId: string) => {
  return (destination.type === 'user' ? destination.channelId : destination.channel.id) === channelId;
};

/** Searching and picking destinations. What was picked comes first once the search is empty again. */
export const useDestinations = ({
  destinations,
  onlySuggestsRecent = destinations === undefined,
  initial = [],
  originId,
  limit,
  clearsSearch = true,
}: UseDestinationsOptions) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [known] = useState(() => destinations ?? getDestinations());
  const frequentPlaces = useFrequentKeys('place');

  const suggested = useMemo(() => {
    const ids = [...new Set([...getRecentChannels(), ...frequentPlaces])];

    return onlySuggestsRecent ? ids.flatMap((id) => known.find((destination) => isIn(destination, id)) ?? []) : known;
  }, [onlySuggestsRecent, known, frequentPlaces]);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(initial);

  /** Only follows `selected` when the query changes, so rows don't jump while they pick. */
  const [pinned, setPinned] = useState(initial);

  const matches = useMemo(() => {
    const search = parseSearch(query);

    if (search.text !== '') {
      return searchDestinations(known, search);
    }

    const pinnedIds = new Set(pinned.map(getDestinationId));

    const suggestions = suggested.filter((destination) => {
      const id = getDestinationId(destination);

      // People they never talked to can only be searched for.
      const isNew = destination.type === 'user' && !destination.channelId;

      return !isNew && id !== originId && !pinnedIds.has(id);
    });

    const { only } = search;
    const listed = [...pinned, ...suggestions];

    return only ? listed.filter((destination) => isOfType(destination, only)) : listed.slice(0, MAX_SUGGESTIONS);
  }, [known, suggested, pinned, query, originId]);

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
      announce(t.A11Y_FORWARD_RECIPIENT_REMOVED, destination, selected.length - 1);

      return;
    }

    if (isFull) {
      return;
    }

    const next = [destination, ...selected];

    setSelected(next);
    announce(t.A11Y_FORWARD_RECIPIENT_ADDED, destination, next.length);

    if (clearsSearch && query !== '') {
      search('', next);
    }
  };

  useEffect(() => {
    if (query === '') {
      searchRef.current?.focus();
    }
  }, [query]);

  const searchProps = {
    ref: searchRef,
    autoFocus: true,
    placeholder: intl.string(t.SEARCH),
    'aria-label': intl.string(t.SEARCH),
    query,
    onChange: (next: string) => search(next),
    onClear: () => search(''),
  };

  return { searchProps, matches, selected, isSelected, isFull, toggle };
};
