import type { Loadable } from '@core/lib';
import type { AppActivity, Game, GameAnnouncements, GameSearchResult, LibraryEntry, RunningGame } from '@core/types';

export interface GameClientEvents {
  GAMES_LOADING: { gameIds: string[] };

  /** What was asked for and isn't in `games` doesn't exist. */
  GAMES_LOADED: { gameIds: string[]; games: Game[] };

  GAMES_LOAD_FAILED: { gameIds: string[]; error: unknown };

  /** `query` is the way that `toGameQuery` writes it. */
  GAME_SEARCH_CHANGE: { query: string; results: Loadable<GameSearchResult[]> };

  GAME_ANNOUNCEMENTS_CHANGE: { gameId: string; announcements: Loadable<GameAnnouncements> };

  /** What the user plays on this device now. */
  RUNNING_GAME_CHANGE: { game: RunningGame | null };

  /** A program that's connected to the client shows something else, or nothing anymore. */
  APP_ACTIVITY_CHANGE: { connectionId: string; activity: AppActivity | null };

  LIBRARY_CHANGE: { library: Loadable<LibraryEntry[]> };

  /** Apps that were asked for, but that Discord doesn't have anymore. */
  APPLICATIONS_NOT_FOUND: { applicationIds: string[] };
}
