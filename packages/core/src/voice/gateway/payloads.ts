import type { VideoLayer } from '@core/types';

export interface VoiceIdentity {
  server_id: string;
  channel_id: string;
  session_id: string;
  token: string;
}

export interface IdentifyPayload extends VoiceIdentity {
  user_id: string;
  max_dave_protocol_version: number;
  video: boolean;
  streams: VideoLayer[];
}

export interface ReadyPayload {
  ssrc: number;
  ip: string;
  port: number;
  modes: string[];
  streams: VideoLayer[];
}

export interface SessionDescriptionPayload {
  audio_codec?: string;
  video_codec?: string;
  media_session_id?: string;
  sdp?: string;

  /** For a connection without the browser. */
  mode?: string;

  secret_key?: number[];
  dave_protocol_version: number;
}

export interface SpeakingPayload {
  user_id: string;
  ssrc: number;
  speaking: number;
}

export interface VideoPayload {
  user_id: string;
  audio_ssrc: number;
  video_ssrc: number;
  streams?: VideoLayer[];
}

/** How good each video should be, by ssrc, from 0 to 100. `any` is for the ones that aren't in here. */
export type SinkWants = Record<string, number> & { any?: number };

/** `SinkWants`, with how many pixels of each video are shown. */
export type SinkWantsPayload = Record<string, number | Record<string, number>>;

export interface VoiceCodec {
  name: string;
  type: 'audio' | 'video';

  /** The lowest is used if everyone in the call knows it. */
  priority: number;

  payload_type: number;
  rtx_payload_type: number | null;

  /** Browsers can do both with all of theirs. */
  encode?: boolean;

  decode?: boolean;
}
