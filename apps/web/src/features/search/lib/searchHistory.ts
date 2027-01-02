import { omit } from '@discord/core';
import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

const MAX_SEARCHES = 5;

const NO_SEARCHES: string[] = [];

/** The last searches of a server or DM, the newest first. */
const store = createStore<Record<string, string[]>>()(
  persist(() => ({}), {
    name: 'discord-react:search-history',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

const addSearch = (searches: string[], search: string) => {
  const [newest] = searches;

  if (searches.includes(search)) {
    return [search, ...searches.filter((other) => other !== search)];
  }

  // The user wrote on.
  return newest && search.startsWith(newest) ? [search, ...searches.slice(1)] : [search, ...searches];
};

export const addToHistory = (id: string, text: string) => {
  const search = text.trim();

  if (search) {
    store.setState((history) => ({ [id]: addSearch(history[id] ?? [], search).slice(0, MAX_SEARCHES) }));
  }
};

export const clearHistory = (id: string) => store.setState((history) => omit(history, id), true);

export const useSearchHistory = (id: string) => useStore(store, (history) => history[id] ?? NO_SEARCHES);
