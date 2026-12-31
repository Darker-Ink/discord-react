import type { RawVoiceState } from '@core/gateway/normalize';

export interface CallPayload {
  channel_id: string;

  /** The message in the chat about the call. */
  message_id: string;

  region?: string | null;

  /** Ids of people whose phone is ringing. */
  ongoing_rings?: string[];
}

export interface VoiceEvents {
  /** One change or a few that came close together. `VOICE_STATE_UPDATE` comes as this too. */
  VOICE_STATE_UPDATE_BATCH: { voice_states: RawVoiceState[] };

  CALL_CREATE: CallPayload & { voice_states?: RawVoiceState[] };
  CALL_UPDATE: CallPayload;

  /** `unavailable` is when the call's server is down. */
  CALL_DELETE: { channel_id: string; unavailable?: boolean };
}
