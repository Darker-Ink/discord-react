import { HOUR, Routes, SECOND } from '@core/constants';
import { HIDDEN_GAME_IDS, isHopelessQuery, toGameQuery } from '@core/games';
import { chunk } from '@core/lib';
import type { Game, GameSearchResult } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** How many games one request can have. */
const MAX_GAMES = 20;

/** Widgets ask for their games one by one, so they're collected for this long. */
const BATCH_DELAY = 32;

/** Before games are asked for again that couldn't be loaded. */
const RETRY_DELAY = 15 * SECOND;

export const createGameActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  let batch: { ids: Set<string>; done: Promise<void> } | null = null;

  const needsGame = (id: string) => {
    const known = stores.games.getState().games[id];

    if (!known) {
      return true;
    }

    return known.error !== undefined && !known.isLoading && Date.now() - (known.loadedAt ?? 0) >= RETRY_DELAY;
  };

  const fetchGames = async (gameIds: string[]) => {
    dispatcher.dispatch('GAMES_LOADING', { gameIds });

    try {
      const games = await rest.get<Game[]>(Routes.games.all, { query: { game_ids: gameIds } });

      dispatcher.dispatch('GAMES_LOADED', { gameIds, games });
    } catch (error) {
      dispatcher.dispatch('GAMES_LOAD_FAILED', { gameIds, error });
    }
  };

  const startBatch = () => {
    const ids = new Set<string>();

    const done = new Promise((resolve) => setTimeout(resolve, BATCH_DELAY)).then(async () => {
      batch = null;
      await Promise.all(chunk([...ids], MAX_GAMES).map(fetchGames));
    });

    return { ids, done };
  };

  const loadSearch = createLoader<GameSearchResult[]>(context, {
    maxAge: HOUR,
    get: (query) => stores.games.getState().searches[query],
    set: (query, results) => dispatcher.dispatch('GAME_SEARCH_CHANGE', { query, results }),

    request: async (query) => {
      if (isHopelessQuery(query, (shorter) => stores.games.getState().searches[shorter]?.value)) {
        return [];
      }

      const results = await rest.get<GameSearchResult[]>(Routes.games.autocomplete, {
        query: { q: query, filter_group: 'default' },
      });

      return results.filter(({ id }) => !HIDDEN_GAME_IDS.has(id));
    },
  });

  return {
    /** Gets what isn't known yet into the games store. It never rejects. */
    load: (gameIds: string[]) => {
      const wanted = gameIds.filter(needsGame);

      if (wanted.length === 0) {
        return Promise.resolve();
      }

      batch ??= startBatch();
      wanted.forEach((id) => batch?.ids.add(id));

      return batch.done;
    },

    /** Finds games by name. Wait a moment after the last letter. It gives null when it failed. */
    search: (text: string) => {
      const query = toGameQuery(text);

      return query ? loadSearch(query) : Promise.resolve([]);
    },
  };
};
