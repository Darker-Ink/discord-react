import type { Loadable } from '@core/lib';
import type { Game, GameSearchResult } from '@core/types';

export interface GameClientEvents {
  GAMES_LOADING: { gameIds: string[] };

  /** What was asked for and isn't in `games` doesn't exist. */
  GAMES_LOADED: { gameIds: string[]; games: Game[] };

  GAMES_LOAD_FAILED: { gameIds: string[]; error: unknown };

  /** `query` is the way that `toGameQuery` writes it. */
  GAME_SEARCH_CHANGE: { query: string; results: Loadable<GameSearchResult[]> };
}
