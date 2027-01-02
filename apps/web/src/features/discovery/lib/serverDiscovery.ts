import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import type { ServerTabId } from './serverTabs';

/** Every category. */
export const ALL_CATEGORIES = -1;

interface ServerDiscoveryState {
  tabId: ServerTabId;

  /** What's in the box. */
  text: string;

  /** What was searched for, or null while the tabs show. */
  query: string | null;

  categoryId: number;

  /** The category at the time of the search. It stays in the list, also when nothing was found in it. */
  firstCategoryId: number;

  /** The user's own one until they choose one. */
  language: string | undefined;

  /** The categories with the most results, and how many. */
  counts: { categoryId: number; count: number }[];

  /** Where the results were, for when the user comes back from a server. */
  resultsScrollTop: number;
}

export const NO_SEARCH = {
  text: '',
  query: null,
  categoryId: ALL_CATEGORIES,
  firstCategoryId: ALL_CATEGORIES,
  counts: [],
  resultsScrollTop: 0,
} satisfies Partial<ServerDiscoveryState>;

export const INITIAL_DISCOVERY: ServerDiscoveryState = { ...NO_SEARCH, tabId: 'featured', language: undefined };

/** What's open on the page with the servers. It's still there after looking at a server or at the apps. */
export const serverDiscovery = createStore<ServerDiscoveryState>()(() => INITIAL_DISCOVERY);

clearOnLogout(serverDiscovery);

export const useServerDiscovery = <Selected>(selector: (state: ServerDiscoveryState) => Selected) => {
  return useStore(serverDiscovery, selector);
};

export const openServerTab = (tabId: ServerTabId) => serverDiscovery.setState({ tabId });
