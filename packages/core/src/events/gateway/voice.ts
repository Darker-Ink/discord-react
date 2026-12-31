import type { VoiceState } from '@core/types';

export interface VoiceEvents {
  /** Changes that came close together. */
  VOICE_STATE_UPDATE_BATCH: { voice_states: VoiceState[] };
}
