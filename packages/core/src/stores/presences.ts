import type { Presence } from '@core/types';
import { createEventStore } from './createEventStore';
import { getListMembers } from './listMembers';

export interface PresencesState {
  /** By user id. People who aren't in here are offline, as far as we know. */
  presences: Record<string, Presence>;
}

/** Someone has the same status in every server, so only one presence is kept. */
const addPresences = ({ presences }: PresencesState, added: Presence[]) => ({
  presences: { ...presences, ...Object.fromEntries(added.map((presence) => [presence.user.id, presence])) },
});

export const createPresencesStore = createEventStore<PresencesState>({
  initialState: { presences: {} },
  handlers: {
    READY: (_state, { guilds }) => {
      return addPresences(
        { presences: {} },
        guilds.flatMap(({ presences }) => presences),
      );
    },

    READY_SUPPLEMENTAL: (state, { presences }) => addPresences(state, presences),
    GUILD_CREATE: (state, { presences }) => addPresences(state, presences),
    GUILD_MEMBERS_CHUNK: (state, { presences = [] }) => addPresences(state, presences),

    GUILD_MEMBER_LIST_UPDATE: (state, { ops }) => {
      return addPresences(
        state,
        getListMembers(ops).flatMap(({ presence }) => presence ?? []),
      );
    },

    PRESENCE_UPDATE: (state, presence) => addPresences(state, [presence]),
    LOGOUT: () => ({ presences: {} }),
  },
});
