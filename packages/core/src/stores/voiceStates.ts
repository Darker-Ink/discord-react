import { ME } from '@core/constants';
import { toVoiceState, type RawVoiceState } from '@core/gateway/normalize';
import { isEqual, omit } from '@core/lib';
import type { VoiceState } from '@core/types';
import { createEventStore } from './createEventStore';

/** By user id. Someone is in one voice channel of a server at most, whatever device they're on. */
export type VoiceStatesByUser = Record<string, VoiceState>;

export interface VoiceStatesState {
  /** Server id, or `ME` for calls in DMs, then user id. Someone who isn't in here isn't in a voice channel. */
  voiceStates: Record<string, VoiceStatesByUser>;
}

/** Applies changes that came together in one go. People who didn't change stay the same objects. */
const applyChanges = (states: VoiceStatesByUser, changes: RawVoiceState[], guildId: string | null) => {
  const next = { ...states };
  let hasChanged = false;

  for (const change of changes) {
    const known = next[change.user_id];
    const state = toVoiceState(change, guildId);

    if (isEqual(known, state ?? undefined)) {
      continue;
    }

    hasChanged = true;

    if (state) {
      next[change.user_id] = state;
    } else {
      delete next[change.user_id];
    }
  }

  return hasChanged ? next : states;
};

const updateGuild = (
  state: VoiceStatesState,
  guildId: string | null,
  update: (states: VoiceStatesByUser) => VoiceStatesByUser,
) => {
  const key = guildId ?? ME;
  const known = state.voiceStates[key] ?? {};
  const next = update(known);

  return next === known ? state : { voiceStates: { ...state.voiceStates, [key]: next } };
};

/** For channels that are gone. Servers say so with an event for each person too, but calls don't. */
const emptyChannel = (state: VoiceStatesState, guildId: string | null, channelId: string) => {
  return updateGuild(state, guildId, (states) => {
    const left = Object.entries(states).filter(([, { channel_id: id }]) => id === channelId);

    return left.length > 0 ? omit(states, ...left.map(([userId]) => userId)) : states;
  });
};

export const createVoiceStatesStore = createEventStore<VoiceStatesState>({
  initialState: { voiceStates: {} },
  handlers: {
    READY: () => ({ voiceStates: {} }),

    READY_SUPPLEMENTAL: (_state, { voiceStates }) => ({
      voiceStates: Object.fromEntries(
        Object.entries(voiceStates).map(([guildId, states]) => [guildId, applyChanges({}, states, guildId)]),
      ),
    }),

    GUILD_CREATE: ({ voiceStates }, { guild, voiceStates: states }) => ({
      voiceStates: { ...voiceStates, [guild.id]: applyChanges({}, states, guild.id) },
    }),

    GUILD_DELETE: ({ voiceStates }, { id }) => ({ voiceStates: omit(voiceStates, id) }),

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: changes }) => {
      const byGuild = Map.groupBy(changes, ({ guild_id: guildId }) => guildId ?? null);

      return [...byGuild].reduce(
        (updated, [guildId, guildChanges]) =>
          updateGuild(updated, guildId, (states) => applyChanges(states, guildChanges, guildId)),
        state,
      );
    },

    PASSIVE_UPDATE_V2: (state, update) => {
      const { guild_id: guildId, updated_voice_states: changes = [], removed_voice_states: removed = [] } = update;

      return updateGuild(state, guildId, (states) => {
        const updated = applyChanges(states, changes, guildId);

        return removed.some((userId) => userId in updated) ? omit(updated, ...removed) : updated;
      });
    },

    CALL_CREATE: (state, { voice_states: changes = [] }) => {
      return updateGuild(state, null, (states) => applyChanges(states, changes, null));
    },

    CALL_DELETE: (state, { channel_id: channelId }) => emptyChannel(state, null, channelId),
    CHANNEL_DELETE: (state, { id, guild_id: guildId = null }) => emptyChannel(state, guildId, id),

    LOGOUT: () => ({ voiceStates: {} }),
  },
});
