import { Routes } from '@core/constants';
import type { GameAnnouncements } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** How many the page of a game shows. */
const ANNOUNCEMENT_COUNT = 8;

export const createGameAnnouncementActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  return {
    /** The newest messages from the announcement channel of a game's own server, into `stores.gameAnnouncements`. */
    loadAnnouncements: createLoader<GameAnnouncements>(context, {
      get: (gameId) => stores.gameAnnouncements.getState().announcements[gameId],
      set: (gameId, announcements) => dispatcher.dispatch('GAME_ANNOUNCEMENTS_CHANGE', { gameId, announcements }),
      request: (gameId) => rest.get(Routes.games.announcements(gameId), { query: { limit: ANNOUNCEMENT_COUNT } }),
    }),
  };
};
