import { ME } from '@core/constants';
import { omit } from '@core/lib';
import type { VoiceState } from '@core/types';
import { createEventStore } from './createEventStore';

export interface VoiceStatesState {
  /** Server id, or `ME` for calls in DMs, then user id. Someone who isn't in here isn't in a voice channel. */
  voiceStates: Record<string, Record<string, VoiceState>>;
}

const keyByUser = (states: VoiceState[]) => Object.fromEntries(states.map((state) => [state.user_id, state]));

export const createVoiceStatesStore = createEventStore<VoiceStatesState>({
  initialState: { voiceStates: {} },
  handlers: {
    READY: () => ({ voiceStates: {} }),

    READY_SUPPLEMENTAL: (_state, { voiceStates }) => ({
      voiceStates: Object.fromEntries(Object.entries(voiceStates).map(([id, states]) => [id, keyByUser(states)])),
    }),

    GUILD_CREATE: (state, { guild, voiceStates }) => ({
      voiceStates: { ...state.voiceStates, [guild.id]: keyByUser(voiceStates) },
    }),

    GUILD_DELETE: ({ voiceStates }, { id }) => {
      const { [id]: _removed, ...others } = voiceStates;

      return { voiceStates: others };
    },

    VOICE_STATE_UPDATE: ({ voiceStates }, update) => {
      const guildId = update.guild_id ?? ME;
      const states = voiceStates[guildId] ?? {};

      return {
        voiceStates: {
          ...voiceStates,
          [guildId]: update.channel_id ? { ...states, [update.user_id]: update } : omit(states, update.user_id),
        },
      };
    },

    LOGOUT: () => ({ voiceStates: {} }),
  },
});
