import { getSearchKey, type Channel } from '@discord/core';
import { useEffect, useRef } from 'react';
import { useStore } from 'zustand';
import { closeSearch } from '@/features/search/lib/searchActions';
import { searchStore, setSearchCovered } from '@/features/search/lib/searchStore';
import { useThreadPanel } from '@/features/threads';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useSearchPlace } from './useSearchPlace';

/** Where the results are from, when they're next to the channel. They take turns with a thread, the last one wins. */
export const useSearchPanel = (channel: Channel) => {
  const { place } = useSearchPlace(channel);
  const hasResults = useClientStore('search', ({ searches }) => getSearchKey(place) in searches);
  const isCovered = useStore(searchStore, (state) => state.isCovered);

  return hasResults && !isCovered ? place : undefined;
};

/** For buttons that put something else in the place of the results. */
export const useOpenSearch = (channel: Channel) => {
  const place = useSearchPanel(channel);

  return {
    isSearchOpen: place !== undefined,
    closeSearch: () => place && closeSearch(getSearchKey(place)),
  };
};

/** A thread that opens covers the results, until it's closed or the user goes to another channel. */
export const useThreadsCoverSearch = (channelId: string) => {
  const thread = useThreadPanel(channelId);
  const known = useRef(thread);

  useEffect(() => setSearchCovered(false), [channelId]);

  useEffect(() => {
    if (known.current !== thread) {
      known.current = thread;
      setSearchCovered(thread !== undefined);
    }
  }, [thread]);
};
