import { omit, type Loadable } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface TopExpressionsState {
  /** What people in a server use the most, as ids or normal emojis. By server id. */
  emojis: Record<string, Loadable<string[]>>;

  sounds: Record<string, Loadable<string[]>>;
}

export const createTopExpressionsStore = createEventStore<TopExpressionsState>({
  initialState: { emojis: {}, sounds: {} },
  handlers: {
    TOP_EXPRESSIONS_CHANGE: (state, { kind, guildId, ids }) => ({ [kind]: { ...state[kind], [guildId]: ids } }),
    GUILD_DELETE: ({ emojis, sounds }, { id }) => ({ emojis: omit(emojis, id), sounds: omit(sounds, id) }),
    LOGOUT: () => ({ emojis: {}, sounds: {} }),
  },
});
