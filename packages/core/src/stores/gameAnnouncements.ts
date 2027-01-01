import type { Loadable } from '@core/lib';
import type { GameAnnouncements } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GameAnnouncementsState {
  /** By game id. */
  announcements: Record<string, Loadable<GameAnnouncements>>;
}

export const createGameAnnouncementsStore = createEventStore<GameAnnouncementsState>({
  initialState: { announcements: {} },
  handlers: {
    GAME_ANNOUNCEMENTS_CHANGE: (state, { gameId, announcements }) => ({
      announcements: { ...state.announcements, [gameId]: announcements },
    }),

    LOGOUT: () => ({ announcements: {} }),
  },
});
