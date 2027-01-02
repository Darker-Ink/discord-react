import { MINUTE, type DiscoverableGuild } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';
import { ALL_CATEGORIES, INITIAL_DISCOVERY, NO_SEARCH, serverDiscovery } from './serverDiscovery';

const MAX_AGE = 10 * MINUTE;

export interface ServerList {
  guilds: DiscoverableGuild[];
  total: number;
  isLoading: boolean;
  loadedAt: number;
}

interface Search {
  query: string;
  categoryId: number;
  language: string | undefined;
}

/** Recommended ones by category, and results by all of what was searched for. */
const serverLists = createStore<Record<string, ServerList>>()(() => ({}));

clearOnLogout(serverLists);

const NOTHING: ServerList = { guilds: [], total: 0, isLoading: false, loadedAt: 0 };

const TAB_PREFIX = 'tab:';

const getTabKey = (categoryId = ALL_CATEGORIES) => `${TAB_PREFIX}${categoryId}`;

const getSearchKey = ({ query, categoryId, language }: Search) =>
  `search:${JSON.stringify([query, categoryId, language])}`;

const change = (key: string, changes: Partial<ServerList>) => {
  serverLists.setState((lists) => ({ [key]: { ...(lists[key] ?? NOTHING), ...changes } }));
};

export const useTabServers = (categoryId: number | undefined) =>
  useStore(serverLists, (lists) => lists[getTabKey(categoryId)]);

export const useFoundServers = (search: Search) => useStore(serverLists, (lists) => lists[getSearchKey(search)]);

/** Gets the servers that Discord recommends, unless they're recent. Without any it shows none, like Discord. */
export const loadTabServers = async (categoryId: number | undefined) => {
  const key = getTabKey(categoryId);
  const known = serverLists.getState()[key];

  if (known && (known.isLoading || Date.now() - known.loadedAt <= MAX_AGE)) {
    return;
  }

  change(key, { ...NOTHING, isLoading: true });

  try {
    const { guilds, total } = await client.discovery.getFeatured(categoryId);

    change(key, { guilds, total, isLoading: false, loadedAt: Date.now() });
  } catch {
    change(key, { isLoading: false });
  }
};

/** Gets the first results, or the next ones. Ones that are there already stay. */
const loadPage = async (search: Search, { withCounts = false } = {}) => {
  const key = getSearchKey(search);
  const { guilds } = serverLists.getState()[key] ?? NOTHING;
  const { query, categoryId, language } = search;

  change(key, { isLoading: true });

  try {
    const found = await client.discovery.search({
      query,
      categoryId: categoryId === ALL_CATEGORIES ? undefined : categoryId,
      language,
      offset: guilds.length,
      withCounts,
    });

    change(key, {
      guilds: [...guilds, ...found.guilds],
      total: found.total_count,
      isLoading: false,
      loadedAt: Date.now(),
    });

    return found.categories ?? [];
  } catch {
    change(key, { isLoading: false });

    return [];
  }
};

/** Results are only kept for as long as it's the same text. */
const forgetResults = () => {
  const tabs = Object.entries(serverLists.getState()).filter(([key]) => key.startsWith(TAB_PREFIX));

  serverLists.setState(Object.fromEntries(tabs), true);
};

export const closeServerSearch = () => {
  forgetResults();
  serverDiscovery.setState(NO_SEARCH);
};

/** Back to how the page looks at first. */
export const resetServerDiscovery = () => {
  forgetResults();
  serverDiscovery.setState(INITIAL_DISCOVERY, true);
};

const getSearch = (): Search => {
  const { query, categoryId, language } = serverDiscovery.getState();

  return { query: query ?? '', categoryId, language };
};

const MAX_CATEGORIES = 8;

export const searchServers = async () => {
  const { text, query, categoryId } = serverDiscovery.getState();

  if (text.trim() === '' || text === query) {
    return;
  }

  forgetResults();
  serverDiscovery.setState({ query: text, firstCategoryId: categoryId, resultsScrollTop: 0 });

  const categories = await loadPage(getSearch(), { withCounts: true });

  if (serverDiscovery.getState().query === text) {
    serverDiscovery.setState({
      counts: categories.slice(0, MAX_CATEGORIES).map(({ id, count }) => ({ categoryId: Number(id), count })),
    });
  }
};

const loadResults = () => {
  const search = getSearch();

  if (!serverLists.getState()[getSearchKey(search)]) {
    void loadPage(search);
  }
};

export const chooseCategory = (categoryId: number) => {
  serverDiscovery.setState({ categoryId });
  loadResults();
};

export const chooseLanguage = (language: string) => {
  serverDiscovery.setState({ language });
  loadResults();
};

export const loadMoreResults = () => {
  const search = getSearch();
  const list = serverLists.getState()[getSearchKey(search)];

  if (list && !list.isLoading && list.guilds.length < list.total) {
    void loadPage(search);
  }
};
