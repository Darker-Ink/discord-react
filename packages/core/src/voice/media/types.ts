import type { Encryption, EncryptionSetup } from '@core/voice/e2ee/types';
import type {
  ReadyPayload,
  SessionDescriptionPayload,
  SinkWantsPayload,
  VoiceCodec,
} from '@core/voice/gateway/payloads';
import type { MediaKind } from '@core/voice/sdp/readOffer';
import type { RtcKind, VideoLayer } from '@core/types';

export type MediaState = 'connecting' | 'ice-checking' | 'dtls-connecting' | 'connected' | 'disconnected' | 'no-route';

/** What the user can send: their microphone and camera, or their screen. */
export interface LocalSource {
  getTrack: (kind: MediaKind) => MediaStreamTrack | null;
  isSpeaking: () => boolean;

  /** What the video is taken in. */
  getFormat: () => VideoFormat;

  /** Called after any of it changed. Returns how to stop. */
  subscribe: (listener: () => void) => () => void;
}

export interface VideoFormat {
  width: number;
  height: number;
  frameRate: number;

  /** As large as the screen is, so the others are only the most it can be. */
  isSource: boolean;
}

/** Where the sound goes, and what it's encrypted with on the way. */
export interface UdpAddress {
  address: string;
  port: number;
  mode: string;
}

/** What a voice server has to know to answer. It's sent the way it is. */
export type MediaOffer = { codecs: VoiceCodec[] } & (
  | {
      protocol: 'webrtc';

      /** Only the lines that the server looks at. */
      data: string;

      sdp: string;
    }
  | ({ protocol: 'udp'; data: UdpAddress } & UdpAddress)
);

/** The user's own ssrcs. They're 0 for what isn't sent. */
export interface LocalStreams {
  audioSsrc: number;
  videoSsrc: number;
  rtxSsrc: number;
  layers: VideoLayer[];
}

export interface ConnectionStats {
  /** In milliseconds. Null without an answer yet. */
  ping: number | null;

  /** In percent. Null when it can't be told. */
  lossRate: number | null;
}

export interface MediaHandlers {
  /** Once, when it can start. */
  onOffer: (offer: MediaOffer) => void;

  onStateChange: (state: MediaState) => void;

  /** The user sends something else now. */
  onLocalStreams: (streams: LocalStreams) => void;

  /** The user started or stopped to speak. `flags` are from `SpeakingFlags`. */
  onSpeaking: (flags: number, ssrc: number) => void;

  /** Every few seconds. */
  onStats: (stats: ConnectionStats) => void;
}

/** The sound and video of one connection, both ways. Its voice server is reached through another connection, see `voice/connection`. */
export interface MediaConnection {
  setCodecs: (audio: string, video: string) => void;

  /** What the voice server answered to the offer. */
  setDescription: (description: SessionDescriptionPayload) => void;

  /** Someone joined. What they send is known later, if they send anything. */
  addUser: (userId: string) => void;

  /** Someone to listen to. A video of 0 is for none, and null keeps the one that was there. */
  setUser: (userId: string, audioSsrc: number, videoSsrc: number | null) => void;

  removeUser: (userId: string) => void;

  /** What the voice server wants of the user's own video. */
  setDemand: (wants: SinkWantsPayload) => void;

  /** Null without end-to-end encryption. */
  createEncryption: ((setup: EncryptionSetup) => Encryption) | null;

  /** Volumes, devices or the quality changed. */
  update: () => void;

  /** The browser allows sound now. */
  play: () => void;

  destroy: () => void;
}

export interface MediaOptions extends MediaHandlers {
  kind: RtcKind;
  userId: string;

  server: ReadyPayload;

  /** What the voice server offers for the user's own video. */
  layers: VideoLayer[];
}

/** How loud someone is for the user. */
export interface OutputSettings {
  /** 1 is as loud as they are. */
  volume: number;

  isMuted: boolean;
}

/** What a connection needs to know of the user's settings, and where it reports to. */
export interface MediaEnvironment {
  /** In bits per second. */
  getAudioBitrate: () => number;

  /** The channel always wants the best video. */
  isFullQuality: () => boolean;

  getOutput: (userId: string) => OutputSettings;

  /** Of everyone together. 1 is as loud as they are. */
  getOutputVolume: () => number;

  getOutputDevice: () => string | null;

  /** Someone else, or the user. */
  onSpeaking: (userId: string, flags: number) => void;

  onVideo: (userId: string, video: MediaStream | null) => void;

  /** Sound only works after a click. Call `allowSound` in one. */
  onBlocked: () => void;
}

export type ConnectMedia = (options: MediaOptions) => MediaConnection;
