import type { Search, SearchPage, SendError } from '@core/types';

/** `key` comes from `getSearchKey`. */
export interface SearchClientEvents {
  /** The first page, another one, or more of a tab. */
  SEARCH_START: { key: string; search: Search };

  SEARCH_INDEXING: { key: string; indexedCount: number };
  SEARCH_LOADED: { key: string; page: SearchPage };
  SEARCH_FAILED: { key: string; error: SendError };
  SEARCH_CLEAR: { key: string };
}
