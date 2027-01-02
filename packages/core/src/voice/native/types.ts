import type { ScreenSourceKind } from '@core/desktop';
import type { LevelListener } from '@core/types';
import type { VoiceDevice } from '@core/voice/browser';
import type { MemberKeyChanges } from '@core/voice/e2ee/types';

/**
 * Discord's own voice module, the way the desktop app gives it to the page. Names and values are the module's.
 */
export interface NativeVoice {
  /** The newest version of end-to-end encryption that it knows. */
  encryptionVersion: number;

  /** Only newer Macs can send video in H265. */
  canEncodeH265: boolean;

  /** What a video loses first when the connection is slow. */
  degradation: { camera: number; screen: number; source: number };

  /** For the microphone and everything that's played. Only what's in it changes. */
  setOptions: (options: NativeOptions) => void;

  /** macOS asks the user the first time. */
  askForAccess: (kind: 'microphone' | 'camera') => Promise<boolean>;

  listDevices: () => Promise<VoiceDevice[]>;
  onDevicesChange: (run: () => void) => void;

  /** `default` is the usual one. */
  setInputDevice: (id: string) => void;

  setOutputDevice: (id: string) => void;

  /** `disabled` turns the camera off. */
  setCamera: (id: string) => void;

  /** 1 is as loud as it is. */
  setInputVolume: (volume: number) => void;

  setOutputVolume: (volume: number) => void;

  /** Plays the microphone back to the user. */
  setLoopback: (isOn: boolean, options: NativeOptions) => void;

  /** How loud the microphone is, in decibels. It's open until the listener is null. */
  setLevelListener: (listener: LevelListener | null) => void;

  /**
   * Lets the user pick a screen or window in the system's own window, where apps can't see them. Then a connection can
   * share `PICKED_SOURCE`. Returns false when they didn't want to.
   */
  pickSource: (kind: ScreenSourceKind) => Promise<boolean>;

  /** Call it when it isn't shared anymore. */
  releasePicked: () => void;

  /** The video codecs of this computer. */
  getCodecs: () => Promise<NativeCodec[]>;

  connect: (userId: string, options: NativeConnectionOptions, onConnect: NativeConnectListener) => NativeConnection;

  /**
   * Sends the pictures of a video to the page, until `closeVideo`. They come over the port of a message with the type
   * `NATIVE_VIDEO_MESSAGE`. Each one has to be answered before the next comes.
   */
  openVideo: (id: string) => void;

  closeVideo: (id: string) => void;
}

/** The type of the message that a video's port comes with. */
export const NATIVE_VIDEO_MESSAGE = 'inkcord:native-video';

export interface NativeVideoMessage {
  type: typeof NATIVE_VIDEO_MESSAGE;
  id: string;
}

export type NativeOptions = Record<string, unknown>;

export interface NativeCodec {
  name: string;
  encode: boolean;
  decode: boolean;
}

export interface NativeConnectionOptions {
  ssrc: number;
  address: string;
  port: number;
  modes: string[];
  experiments: string[];
  streamParameters: NativeStream[];
  context: 'default' | 'stream';
  videoSupported: boolean;
  qosEnabled: boolean;

  /** Whose screen it is. */
  streamUserId?: string;
}

/** One sound or video that the user sends. */
export interface NativeStream {
  type: string;
  rid: string;
  ssrc: number;
  rtxSsrc?: number;
  quality?: number;
  active?: boolean;
  soundshare?: boolean;
  maxBitrate?: number;
  minBitrate?: number;
  targetBitrate?: number;
  maxFrameRate?: number;
  maxPixelCount?: number;
  maxResolution?: { type: string; width: number; height: number };
}

/** The error is empty when it worked. The address is the user's own, as others see it. */
export type NativeConnectListener = (error: string | null, address: { address: string; port: number } | null) => void;

/** Someone to listen to. */
export interface NativeUser {
  id: string;
  ssrc: number;
  videoSsrc: number;
  videoSsrcs: number[];
  rtxSsrc: number;
  mute: boolean;
  volume: number;
}

export interface NativeDesktopSource {
  /** `screen`, `window` or `prepicked`. */
  type: string;

  /** The system's own id. */
  sourceId: string;
}

/** What the user picked with `pickSource`. */
export const PICKED_SOURCE: NativeDesktopSource = { type: 'prepicked', sourceId: '0' };

/** What the module says about a commit or welcome: whether it worked, the version of the group and who's in it now. */
type ProcessedListener = (isApplied: boolean, version: number, roster?: { changes: MemberKeyChanges }) => void;

export interface NativeConnection {
  destroy: () => void;
  setTransportOptions: (options: NativeOptions) => void;
  setSelfMute: (isMuted: boolean) => void;
  setPTTActive: (isActive: boolean, isPriority: boolean, ignoresMute: boolean) => void;

  /** Adds or changes them. */
  mergeUsers: (users: NativeUser[]) => void;

  destroyUser: (userId: string) => void;
  setLocalVolume: (userId: string, volume: number) => void;
  setLocalMute: (userId: string, isMuted: boolean) => void;

  setVideoBroadcast: (isOn: boolean) => void;

  /** What's captured how depends on the system, so the app adds that. */
  setDesktopSource: (source: NativeDesktopSource | null) => void;

  /** Whose sound goes with it. A whole screen has the sound of everything but this app. */
  setDesktopSound: (source: NativeDesktopSource | null) => void;

  /** A camera or capture card in place of a screen. Empty without sound. */
  setDevices: (devices: { videoInputDeviceId: string; audioInputDeviceId: string } | null) => void;

  getEncryptionModes: (onModes: (modes: string[]) => void) => void;
  getStats: (onStats: (stats: string) => void) => void;

  setPingInterval: (milliseconds: number) => void;
  setPingCallback: (onPing: (milliseconds: number) => void) => void;
  setOnConnectionFailedCallback: (onFail: (reason: string) => void) => void;

  /** The user too. Flags are from `SpeakingFlags`. */
  setOnSpeakingCallback: (onSpeaking: (userId: string, flags: number) => void) => void;

  /** `id` is for `openVideo`. Without a video, it's empty and the ssrc 0. */
  setOnVideoCallback: (onVideo: (userId: string, ssrc: number, id: string, streams: NativeStream[]) => void) => void;

  /** The window that's shared was closed. */
  setOnDesktopSourceEnded: (onEnd: () => void) => void;

  /** The sound of what's shared starts or ends. */
  setOnSoundshare: (onSound: (isOn: boolean) => void) => void;

  setOnSoundshareEnded: (onEnd: () => void) => void;

  prepareSecureFramesTransition: (transitionId: number, version: number, onReady: () => void) => void;
  prepareSecureFramesEpoch: (epoch: string, version: number, groupId: string) => void;
  executeSecureFramesTransition: (transitionId: number, onDone: (isApplied: boolean) => void) => void;
  updateMLSExternalSender: (data: Uint8Array) => void;
  getMLSKeyPackage: (onPackage: (data: Uint8Array) => void) => void;
  processMLSProposals: (data: Uint8Array, onAnswer: (data: Uint8Array) => void) => void;
  prepareMLSCommitTransition: (transitionId: number, data: Uint8Array, onDone: ProcessedListener) => void;
  processMLSWelcome: (transitionId: number, data: Uint8Array, onDone: ProcessedListener) => void;

  setSecureFramesStateUpdateCallback: (
    onChange: (state: { version: number; epochAuthenticator: string }) => void,
  ) => void;
}
