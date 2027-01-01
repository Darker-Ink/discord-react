import type { RunningGame } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RunningGameState {
  game: RunningGame | null;
}

/** The game that the user plays on this device. Only the desktop app knows it. */
export const createRunningGameStore = createEventStore<RunningGameState>({
  initialState: { game: null },
  handlers: {
    RUNNING_GAME_CHANGE: (_state, { game }) => ({ game }),
  },
});
