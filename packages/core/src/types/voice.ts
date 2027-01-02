import type { APIVoiceRegion, APIVoiceState } from 'discord-api-types/v10';

export type VoiceRegion = APIVoiceRegion;

/** Someone in a voice channel. Their member is in the members store. */
export interface VoiceState extends Omit<APIVoiceState, 'member' | 'channel_id'> {
  channel_id: string;

  /** Unix time in seconds. */
  connected_at?: number;

  /** Whether others may see it on the profile. */
  discoverable?: boolean;
}

/**
 * Where a connection to a voice server is:
 *
 * - `awaiting-endpoint`: Discord didn't say yet which server it is
 * - `connecting`, `authenticating`: the socket opens, then the server checks who it is
 * - `rtc-connecting`, `ice-checking`, `dtls-connecting`: the connection for the sound is made
 * - `rtc-connected`: everything works
 * - `no-route`: the sound can't get through, like behind a strict firewall
 */
export type RtcState =
  | 'disconnected'
  | 'awaiting-endpoint'
  | 'connecting'
  | 'authenticating'
  | 'rtc-connecting'
  | 'ice-checking'
  | 'dtls-connecting'
  | 'rtc-connected'
  | 'rtc-disconnected'
  | 'no-route';

export type RtcQuality = 'unknown' | 'bad' | 'average' | 'fine';

export interface RtcPing {
  /** Unix time in milliseconds. */
  time: number;

  /** In milliseconds. */
  value: number;
}

/** What's sent is either the voice of a channel, or a shared screen. Each has its own connection and volumes. */
export type RtcKind = 'voice' | 'stream';

/** A call that the user was in until they joined it on another device, or closed the app. */
export interface RejoinOffer {
  channelId: string;
  reason: 'other-device' | 'closed';
}

/** The state of end-to-end encryption. Version 0 is without it. */
export interface EncryptionState {
  version: number;

  /** Everyone in the call has the same one, so they can compare it. Empty without encryption. */
  epochAuthenticator: string;

  /** The public keys of everyone in the group in base64, by user id. */
  memberKeys: Record<string, string>;
}

/** A connection to a voice server. */
export interface RtcConnectionInfo {
  state: RtcState;

  /** It lost the server and tries again by itself. */
  willReconnect: boolean;

  /** The call only takes clients with end-to-end encryption, and this one can't do it. */
  encryptionRequired: boolean;

  /** Null in a call. */
  guildId: string | null;

  channelId: string;

  /** The address of the voice server. Its region is in it. */
  hostname: string | null;

  quality: RtcQuality;

  /** The newest last. */
  pings: RtcPing[];

  /** How much of what the user sends gets lost, in percent. Null until it's known. */
  lossRate: number | null;

  /** When it was connected first, in milliseconds. */
  connectedAt: number | null;

  encryption: EncryptionState | null;

  /** Everyone the voice server knows, the user too. */
  userIds: string[];
}

export type VoiceInputMode = 'voice-activity' | 'push-to-talk';

/** Everything for a clear voice, nothing that changes it, or what the user chose themselves. */
export type VoiceInputProfile = 'voice-isolation' | 'studio' | 'custom';

/** How this device records and plays. It isn't synced, because every device is different. */
export interface VoiceSettings {
  /** Goes before some of the others, see `applyInputProfile`. */
  inputProfile: VoiceInputProfile;

  inputMode: VoiceInputMode;

  /** In decibels, from -100 to 0. What's louder is sent. */
  threshold: number;

  /** The desktop app finds the threshold by itself. Browsers can't. */
  isThresholdAutomatic: boolean;

  /** All of them have to be held, like `['ControlLeft', 'KeyV']`. They're codes of keyboard events. Empty without any. */
  pushToTalkKeys: string[];

  /** How long the user is still heard after they let go of the key, in milliseconds. */
  releaseDelay: number;

  echoCancellation: boolean;
  noiseSuppression: boolean;
  automaticGainControl: boolean;

  /** Null is the usual one of the device. */
  inputDeviceId: string | null;

  outputDeviceId: string | null;
  cameraDeviceId: string | null;

  /** In percent, 100 at most. How loud others hear the user. */
  inputVolume: number;

  /** In percent. It can be more than 100, but browsers don't play it louder. */
  outputVolume: number;
}

/** Gets decibels from -100 to 0, and whether others would hear it. */
export type LevelListener = (level: number, isSpeaking: boolean) => void;

/** Why a microphone, camera or screen can't be used. */
export type CaptureError = 'denied' | 'not-found' | 'failed';

/** A microphone, speaker or camera. */
export type { VoiceDevice } from '@core/voice/browser';

/** What a shared screen is sent in. */
export interface StreamQuality {
  /** In lines. `SOURCE_HEIGHT` is the size of the screen. */
  height: number;

  /** In pictures a second. */
  frameRate: number;
}

/** How this device shares its screen. The quality is only for `StreamPreset.Custom`. */
export interface StreamSettings extends StreamQuality {
  /** One of `StreamPreset`. */
  preset: number;

  hasSound: boolean;
}

export interface VideoSize {
  width: number;
  height: number;
}

/** One quality of a video. Discord's name for it is a stream. */
export interface VideoLayer {
  type?: string;
  rid?: string;
  ssrc?: number;
  rtx_ssrc?: number;
  active?: boolean;

  /** 100 is the best one. */
  quality?: number;

  max_bitrate?: number;
  max_framerate?: number;

  /** Both sizes are 0 for `source`, the size of the screen. */
  max_resolution?: VideoSize & { type: string };
}

/** The best that a video is sent in. */
export interface VideoQualityInfo {
  resolution: (VideoSize & { type: string }) | null;
  frameRate: number | null;
}

/**
 * - `connecting`: Discord was asked for it
 * - `reconnecting`: its server went away, and another one comes
 * - `ended`: stays there while it's the large one on the screen, so the user sees that it's over
 * - `failed`: it didn't start
 */
export type StreamState = 'connecting' | 'active' | 'reconnecting' | 'paused' | 'ended' | 'failed';
