import type { EncryptionLibrary, FrameCryptor } from '@core/voice/e2ee/types';
import type { SinkWantsPayload, VoiceCodec } from '@core/voice/gateway/payloads';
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

/** What a voice server has to know to answer. */
export interface MediaOffer {
  /** Only the lines that the server looks at. */
  sdp: string;

  codecs: VoiceCodec[];
}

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
  setServerSdp: (sdp: string) => void;

  /** Someone to listen to. A video of 0 is for none, and null keeps the one that was there. */
  setUser: (userId: string, audioSsrc: number, videoSsrc: number | null) => void;

  removeUser: (userId: string) => void;

  /** What the voice server wants of the user's own video. */
  setDemand: (wants: SinkWantsPayload) => void;

  /** Missing when the browser can't change frames before they're sent, or there's no library for it. */
  cryptor: FrameCryptor | null;

  /** Volumes, devices or the quality changed. */
  update: () => void;

  /** The browser allows sound now. */
  play: () => void;

  destroy: () => void;
}

export interface MediaOptions extends MediaHandlers {
  kind: RtcKind;
  userId: string;

  /** What the voice server offers for the user's own video. */
  layers: VideoLayer[];

  /** The connection has to be made for it. */
  encryption?: EncryptionLibrary;
}

export type ConnectMedia = (options: MediaOptions) => MediaConnection;
