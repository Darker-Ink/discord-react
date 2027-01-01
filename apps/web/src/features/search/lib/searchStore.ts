import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

interface SearchEntry {
  /** What's in the field. */
  text: string;

  /** What the results are for. */
  searched?: string;

  /** Results from people who are blocked or ignored. */
  showsHidden?: boolean;

  /** Once in a while there's another picture when nothing was found. */
  hasBanana?: boolean;
}

interface SearchState {
  /** By `getSearchKey`. They're still there when the user comes back to the server or DM. */
  entries: Record<string, SearchEntry>;

  /** A thread was opened in the place of the results. */
  isCovered: boolean;
}

const EMPTY: SearchEntry = { text: '' };

export const searchStore = createStore<SearchState>()(() => ({ entries: {}, isCovered: false }));

clearOnLogout(searchStore);

export const updateSearchEntry = (key: string, change: Partial<SearchEntry>) => {
  searchStore.setState(({ entries }) => ({ entries: { ...entries, [key]: { ...EMPTY, ...entries[key], ...change } } }));
};

export const getSearchText = (key: string) => searchStore.getState().entries[key]?.text ?? '';

export const useSearchEntry = (key: string) => useStore(searchStore, ({ entries }) => entries[key] ?? EMPTY);

export const setSearchCovered = (isCovered: boolean) => searchStore.setState({ isCovered });
