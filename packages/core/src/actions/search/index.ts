import type { ActionContext } from '@core/actions/context';
import { toSendError } from '@core/actions/uploads';
import { Routes } from '@core/constants';
import { toChannel, type RawChannel } from '@core/gateway/normalize';
import { ClientError, wait } from '@core/lib';
import { getSearchKey } from '@core/stores';
import type {
  Message,
  Search,
  SearchCursor,
  SearchFilters,
  SearchPage,
  SearchPlace,
  SearchSort,
  SearchTab,
  ThreadMember,
} from '@core/types';
import { toSearchQuery, toTabsBody } from './toSearchQuery';

export { getSearchPageCount, RESULTS_PER_PAGE } from './toSearchQuery';

const MAX_ATTEMPTS = 6;

/** In seconds, when Discord doesn't say how long the indexing takes. */
const INDEXING_WAIT = 5;

interface RawResults {
  /** Each message is in a list, because there were others around it once. */
  messages: Message[][];

  channels?: RawChannel[];
  threads?: RawChannel[];

  /** The user's own membership of these threads. */
  members?: ThreadMember[];

  total_results: number;
  cursor?: SearchCursor | null;
}

interface SearchStatus {
  doing_deep_historical_index?: boolean;
  documents_indexed?: number;

  /** In seconds, when Discord has to index the messages first. */
  retry_after?: number;
}

/** Without results it's still indexing. */
type Answer = SearchStatus & { tabs?: Record<string, RawResults> } & Partial<RawResults>;

export interface SearchOptions {
  sort?: SearchSort;

  /** One of Discord's own lists, like all media. */
  tab?: SearchTab;
}

export const createSearchActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** The running search of each key. A new one takes its place. */
  const requests = new Map<string, AbortController>();

  const getResults = (key: string) => stores.search.getState().searches[key];

  const cancel = (key: string) => {
    requests.get(key)?.abort();
    requests.delete(key);
  };

  const cancelAll = () => [...requests.keys()].forEach(cancel);

  dispatcher.subscribe('READY', cancelAll);
  dispatcher.subscribe('LOGOUT', cancelAll);

  const ask = (search: Search, cursor: SearchCursor | null, signal: AbortSignal): Promise<Answer> => {
    const { place, tab } = search;

    if (place.type === 'directMessages') {
      return rest.post(Routes.me.searchMessages, {
        body: toTabsBody(search, cursor),
        signal,
        waitsForRateLimits: true,
      });
    }

    const isGuild = place.type === 'guild';

    if (tab) {
      const path = isGuild ? Routes.messages.searchGuildTabs(place.id) : Routes.messages.searchChannelTabs(place.id);

      return rest.post(path, { body: toTabsBody(search, cursor), signal, waitsForRateLimits: true });
    }

    const path = isGuild ? Routes.messages.searchGuild(place.id) : Routes.messages.searchChannel(place.id);

    return rest.get(path, { query: toSearchQuery(search), signal });
  };

  /** Threads are often archived, so the client doesn't know them yet. */
  const addThreads = ({ threads = [], members }: RawResults, place: SearchPlace) => {
    if (place.type === 'guild' && threads.length > 0) {
      dispatcher.dispatch('THREAD_LIST_SYNC', { guild_id: place.id, threads, members });
    }
  };

  const toPage = (results: RawResults, answer: Answer): SearchPage => ({
    messages: results.messages.flatMap(([message]) => (message ? [message] : [])),
    channels: [...(results.channels ?? []), ...(results.threads ?? [])].map((channel) => toChannel(channel)),
    total: results.total_results,
    cursor: results.cursor && Object.keys(results.cursor).length > 0 ? results.cursor : null,
    isIndexingHistory: answer.doing_deep_historical_index ?? false,
    indexedCount: answer.documents_indexed ?? 0,
  });

  const load = async (
    key: string,
    search: Search,
    cursor: SearchCursor | null,
    signal: AbortSignal,
    attempt = 1,
  ): Promise<void> => {
    const answer = await ask(search, cursor, signal);
    const results = answer.tabs?.[search.tab ?? 'messages'] ?? (answer.messages && (answer as RawResults));

    if (signal.aborted) {
      return;
    }

    if (results) {
      addThreads(results, search.place);
      dispatcher.dispatch('SEARCH_LOADED', { key, page: toPage(results, answer) });

      return;
    }

    if (attempt === MAX_ATTEMPTS) {
      throw new ClientError("Discord hasn't indexed the messages yet");
    }

    dispatcher.dispatch('SEARCH_INDEXING', { key, indexedCount: answer.documents_indexed ?? 0 });

    await wait((answer.retry_after || INDEXING_WAIT) * 1000);

    return signal.aborted ? undefined : load(key, search, cursor, signal, attempt + 1);
  };

  const run = async (search: Search, cursor: SearchCursor | null = null) => {
    const key = getSearchKey(search.place, search.tab);
    const controller = new AbortController();

    cancel(key);
    requests.set(key, controller);
    dispatcher.dispatch('SEARCH_START', { key, search });

    try {
      await load(key, search, cursor, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        dispatcher.dispatch('SEARCH_FAILED', { key, error: toSendError(error) });
      }
    }
  };

  return {
    /** Puts the first results in the search store, by `getSearchKey`. It never fails, the store has the error. */
    start: (place: SearchPlace, filters: SearchFilters, { sort = 'newest', tab }: SearchOptions = {}) => {
      return run({ place, filters, sort, tab, page: 0 });
    },

    /** Opens another page of the same search. */
    showPage: async (key: string, page: number) => {
      const search = getResults(key)?.search;

      if (search) {
        await run({ ...search, page });
      }
    },

    /** Adds more to a tab, if there is more. */
    loadMore: async (key: string) => {
      const { search, status, cursor } = getResults(key) ?? {};

      if (search?.tab && status === 'loaded' && cursor) {
        await run(search, cursor);
      }
    },

    /** Once more after it failed. */
    retry: async (key: string) => {
      const { search, cursor } = getResults(key) ?? {};

      if (search) {
        await run(search, search.tab ? cursor : null);
      }
    },

    clear: (key: string) => {
      cancel(key);
      dispatcher.dispatch('SEARCH_CLEAR', { key });
    },
  };
};
