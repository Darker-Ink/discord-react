import type { VoiceEffect } from '@core/events';
import { createEventStore } from './createEventStore';

export interface VoiceEffectsState {
  /** The last emoji that someone sent in the user's voice channel, by user id. */
  effects: Record<string, VoiceEffect & { sentAt: number }>;
}

/** Sounds aren't kept. Whatever plays them listens to `VOICE_CHANNEL_EFFECT_SEND`. */
export const createVoiceEffectsStore = createEventStore<VoiceEffectsState>({
  initialState: { effects: {} },
  handlers: {
    VOICE_CHANNEL_EFFECT_SEND: (state, effect) => {
      return effect.emoji && typeof effect.animation_type === 'number'
        ? { effects: { ...state.effects, [effect.user_id]: { ...effect, sentAt: Date.now() } } }
        : state;
    },

    VOICE_CHANNEL_SELECT: () => ({ effects: {} }),
    LOGOUT: () => ({ effects: {} }),
  },
});
