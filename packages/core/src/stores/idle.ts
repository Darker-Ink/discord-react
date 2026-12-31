import { createEventStore } from './createEventStore';

export interface IdleState {
  /** When the user was last seen, once that's a while ago. Their status shows as idle then. Null while they're here. */
  idleSince: number | null;

  /** Away from this device. Sooner than idle: it decides whether phones get notifications. */
  isAfk: boolean;
}

export const createIdleStore = createEventStore<IdleState>({
  initialState: { idleSince: null, isAfk: false },
  handlers: {
    IDLE_CHANGE: (_state, { idleSince }) => ({ idleSince }),
    AFK_CHANGE: (_state, { isAfk }) => ({ isAfk }),
    LOGOUT: () => ({ idleSince: null, isAfk: false }),
  },
});
