import type { APIEmoji } from 'discord-api-types/v10';
import type { RawActivityInstance, RawVoiceState } from '@core/gateway/normalize';

export interface CallPayload {
  channel_id: string;

  /** The message in the chat about the call. */
  message_id: string;

  region?: string | null;

  /** Who's being called, and by whom. Both are ids. */
  ongoing_rings?: Record<string, string>;
}

/** An emoji or a sound that someone sent in a voice channel. */
export interface VoiceEffect {
  channel_id: string;
  guild_id?: string;
  user_id: string;
  emoji?: Pick<APIEmoji, 'id' | 'name' | 'animated'> | null;

  /** One of `VoiceEffectAnimation`. */
  animation_type?: number | null;

  animation_id?: number;
  sound_id?: string | number;
  sound_volume?: number;
}

/** Times are Unix times in seconds. Only what was asked for is there. */
export interface VoiceChannelMetadata {
  id: string;
  status?: string | null;
  voice_start_time?: number | null;
}

/** Where the voice server of a channel or a stream is. Without an endpoint there's none for now, and another event comes. */
interface VoiceServer {
  token: string;
  endpoint: string | null;
}

export interface StreamPayload {
  /** See `voice/streamKey`. */
  stream_key: string;

  region: string | null;
  viewer_ids: string[];
  paused: boolean;
}

export interface VoiceEvents {
  /** Someone started, joined or left an app in a channel. */
  EMBEDDED_ACTIVITY_UPDATE_V2: RawActivityInstance;

  /** One change or a few that came close together. `VOICE_STATE_UPDATE` comes as this too. */
  VOICE_STATE_UPDATE_BATCH: { voice_states: RawVoiceState[] };

  /** Calls come with a channel, servers don't. */
  VOICE_SERVER_UPDATE: VoiceServer & { guild_id?: string | null; channel_id?: string | null };

  /** The user shares their screen now, or watches someone else's. */
  STREAM_CREATE: StreamPayload & { rtc_server_id: string; rtc_channel_id?: string };

  STREAM_SERVER_UPDATE: VoiceServer & { stream_key: string };
  STREAM_UPDATE: StreamPayload;

  /** `reason` is one of `StreamDeleteReason`, among others. `unavailable` is when the stream's server is down. */
  STREAM_DELETE: { stream_key: string; reason?: string; unavailable?: boolean };

  CALL_CREATE: CallPayload & { voice_states?: RawVoiceState[] };
  CALL_UPDATE: CallPayload;

  /** `unavailable` is when the call's server is down. */
  CALL_DELETE: { channel_id: string; unavailable?: boolean };

  /** The answer to `Opcode.RequestChannelInfo`. */
  CHANNEL_INFO: { guild_id: string; channels: VoiceChannelMetadata[] };

  VOICE_CHANNEL_STATUS_UPDATE: { guild_id: string; id: string; status: string | null };
  VOICE_CHANNEL_START_TIME_UPDATE: { guild_id: string; id: string; voice_start_time: number | null };
  VOICE_CHANNEL_EFFECT_SEND: VoiceEffect;
}
