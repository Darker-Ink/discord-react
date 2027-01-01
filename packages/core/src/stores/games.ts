import type { Loadable } from '@core/lib';
import type { Game, GameSearchResult } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GamesState {
  /** By id. The value is null when there's no such game. Ones that nothing asked for aren't in here. */
  games: Record<string, Loadable<Game | null>>;

  /** By what was searched for, see `toGameQuery`. */
  searches: Record<string, Loadable<GameSearchResult[]>>;
}

type GameUpdate = (known: Loadable<Game | null> | undefined, id: string) => Loadable<Game | null>;

const EMPTY: GamesState = { games: {}, searches: {} };

const change = ({ games }: GamesState, ids: string[], update: GameUpdate) => ({
  games: { ...games, ...Object.fromEntries(ids.map((id) => [id, update(games[id], id)])) },
});

/** Games that are on profiles and server pages. `games.load` and `games.search` fill it. */
export const createGamesStore = createEventStore<GamesState>({
  initialState: EMPTY,
  handlers: {
    GAMES_LOADING: (state, { gameIds }) =>
      change(state, gameIds, (known) => ({ ...known, isLoading: true, error: undefined })),

    GAMES_LOADED: (state, { gameIds, games }) => {
      const loaded = new Map(games.map((game) => [game.id, game]));
      const loadedAt = Date.now();

      return change(state, [...new Set([...gameIds, ...loaded.keys()])], (known, id) => ({
        value: loaded.get(id) ?? known?.value ?? null,
        isLoading: false,
        loadedAt,
      }));
    },

    GAMES_LOAD_FAILED: (state, { gameIds, error }) => {
      return change(state, gameIds, (known) => ({ ...known, isLoading: false, error, loadedAt: Date.now() }));
    },

    GAME_SEARCH_CHANGE: ({ searches }, { query, results }) => ({ searches: { ...searches, [query]: results } }),

    LOGOUT: () => EMPTY,
  },
});
