import { getSearchKey, omit, type SearchPlace, type SearchSort } from '@discord/core';
import { client } from '@/shared/lib/client';
import { hasAgreedToNsfw } from '@/shared/lib/nsfwAgreements';
import { readSearch, removeUnfinished } from './readSearch';
import { addToHistory } from './searchHistory';
import { getSearchText, searchStore, setSearchCovered, updateSearchEntry } from './searchStore';

const BANANA_CHANCE = 0.05;

const getResults = (key: string) => client.stores.search.getState().searches[key];

/** Undefined where no server asked for it. */
const includesNsfw = (place: SearchPlace) => {
  if (place.type !== 'guild' || !hasAgreedToNsfw(place.id)) {
    return undefined;
  }

  return client.stores.currentUser.getState().user?.nsfw_allowed ?? true;
};

const start = (place: SearchPlace, text: string, sort?: SearchSort) => {
  const { filters } = readSearch(text, place);

  updateSearchEntry(getSearchKey(place), {
    searched: text,
    showsHidden: false,
    hasBanana: Math.random() < BANANA_CHANCE,
  });

  setSearchCovered(false);
  void client.search.start(place, { ...filters, includesNsfw: includesNsfw(place) }, { sort });
};

/** Returns false when there's nothing to search for. `historyId` is where the search is remembered. */
export const search = (place: SearchPlace, text: string, historyId: string) => {
  const finished = removeUnfinished(text, place);
  const hasFilters = Object.keys(readSearch(finished, place).filters).length > 0;

  if (!hasFilters || getResults(getSearchKey(place))?.status === 'loading') {
    return false;
  }

  addToHistory(historyId, finished);
  start(place, finished);

  return true;
};

export const sortResults = (key: string, sort: SearchSort) => {
  const results = getResults(key);
  const { searched } = searchStore.getState().entries[key] ?? {};

  if (results && searched !== undefined && results.status !== 'loading' && results.search.sort !== sort) {
    start(results.search.place, searched, sort);
  }
};

export const showPage = (key: string, page: number) => {
  updateSearchEntry(key, { showsHidden: false });
  void client.search.showPage(key, page);
};

/** The results go away, and the field is empty again. */
export const closeSearch = (key: string) => {
  client.search.clear(key);
  searchStore.setState(({ entries }) => ({ entries: omit(entries, key) }));
};

/** Goes on with the same search in all DMs, or only in this one. */
export const moveSearch = (from: SearchPlace, to: SearchPlace) => {
  const [oldKey, newKey] = [getSearchKey(from), getSearchKey(to)];
  const text = getSearchText(oldKey).trim();
  const sort = getResults(oldKey)?.search.sort;

  closeSearch(oldKey);
  updateSearchEntry(newKey, { text });
  start(to, removeUnfinished(text, to), sort);
};
