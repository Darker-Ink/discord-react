import type { AppDispatcher } from '@core/events';
import { omit, updateItems, updateKey } from '@core/lib';
import type { Message, Search, SearchPage, SearchPlace, SearchResults, SearchTab } from '@core/types';
import { createEventStore } from './createEventStore';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';

export interface SearchState {
  /** By `getSearchKey`. */
  searches: Record<string, SearchResults>;
}

/** Each place has one search, and one more for each tab. */
export const getSearchKey = (place: SearchPlace, tab?: SearchTab) => {
  const id = 'id' in place ? [place.id, place.purpose].filter(Boolean).join(':') : place.type;

  return tab ? `${id}:${tab}` : id;
};

const createResults = (search: Search): SearchResults => ({
  search,
  status: 'loading',
  messages: [],
  channels: [],
  cursor: null,
  isIndexingHistory: false,
  indexedCount: 0,
});

/** Another page keeps the number of results, and more of a tab keeps the results too. */
const startSearch = (known: SearchResults | undefined, search: Search): SearchResults => {
  const isSameSearch = known?.search.filters === search.filters && known.search.sort === search.sort;

  if (!known || !isSameSearch) {
    return createResults(search);
  }

  return {
    ...known,
    search,
    status: 'loading',
    error: undefined,
    messages: search.tab ? known.messages : [],
  };
};

const addPage = (known: SearchResults, { messages, channels, ...page }: SearchPage): SearchResults => {
  const shownIds = new Set(known.messages.map(({ id }) => id));
  const channelIds = new Set(known.channels.map(({ id }) => id));

  return {
    ...known,
    ...page,
    status: 'loaded',
    messages: [...known.messages, ...messages.filter(({ id }) => !shownIds.has(id))],
    channels: [...known.channels, ...channels.filter(({ id }) => !channelIds.has(id))],
  };
};

const mapSearches = (state: SearchState, update: (results: SearchResults) => SearchResults) => {
  const entries = Object.entries(state.searches);

  const next = updateItems(entries, (entry): [string, SearchResults] => {
    const results = update(entry[1]);

    return results === entry[1] ? entry : [entry[0], results];
  });

  return next === entries ? state : { searches: Object.fromEntries(next) };
};

const changeMessage = (state: SearchState, { message_id: id }: MessageIds, update: (message: Message) => Message) => {
  return mapSearches(state, (results) => {
    const messages = updateItems(results.messages, (message) => (message.id === id ? update(message) : message));

    return messages === results.messages ? results : { ...results, messages };
  });
};

const removeMessages = (state: SearchState, isRemoved: (message: Message) => boolean) => {
  return mapSearches(state, (results) => {
    const messages = results.messages.filter((message) => !isRemoved(message));
    const removedCount = results.messages.length - messages.length;

    return removedCount > 0
      ? { ...results, messages, total: Math.max(0, (results.total ?? 0) - removedCount) }
      : results;
  });
};

const changeSearch = ({ searches }: SearchState, key: string, change: Partial<SearchResults>) => ({
  searches: updateKey(searches, key, (results) => ({ ...results, ...change })),
});

export const createSearchStore = (dispatcher: AppDispatcher, stores: MessageHandlerStores) => {
  return createEventStore<SearchState>({
    initialState: { searches: {} },
    handlers: {
      ...createMessageHandlers(changeMessage, stores),

      READY: () => ({ searches: {} }),

      SEARCH_START: ({ searches }, { key, search }) => ({
        searches: { ...searches, [key]: startSearch(searches[key], search) },
      }),

      SEARCH_INDEXING: (state, { key, indexedCount }) => {
        return changeSearch(state, key, { status: 'indexing', isIndexingHistory: true, indexedCount });
      },

      SEARCH_LOADED: ({ searches }, { key, page }) => ({
        searches: updateKey(searches, key, (results) => addPage(results, page)),
      }),

      SEARCH_FAILED: (state, { key, error }) => changeSearch(state, key, { status: 'failed', error }),
      SEARCH_CLEAR: ({ searches }, { key }) => ({ searches: omit(searches, key) }),

      MESSAGE_DELETE: (state, { id: removedId }) => removeMessages(state, ({ id }) => id === removedId),
      MESSAGE_DELETE_BULK: (state, { ids }) => removeMessages(state, ({ id }) => ids.includes(id)),

      LOGOUT: () => ({ searches: {} }),
    },
  })(dispatcher);
};
