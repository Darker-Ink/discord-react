/** Plays the sound of one person. */
export interface SoundPlayer {
  /** From 0 to 1. */
  setVolume: (volume: number) => void;

  setMuted: (isMuted: boolean) => void;

  /** Null is the usual one. */
  setDevice: (deviceId: string | null) => void;

  /** Tries again after the browser didn't allow it. */
  play: () => void;

  destroy: () => void;
}

/** Measures how loud a sound is at the moment of the call, in decibels. 0 is the loudest. */
export interface SoundMeter {
  /** The loudest frequency. Good to tell a voice from noise. */
  getPeak: () => number;

  /** All of it together. */
  getLevel: () => number;

  destroy: () => void;
}

/** A quieter copy of a sound. */
export interface SoundGain {
  track: MediaStreamTrack;

  /** From 0 to 1. */
  setVolume: (volume: number) => void;

  destroy: () => void;
}

export type VoiceDeviceKind = 'input' | 'output' | 'camera';

export interface VoiceDevice {
  id: string;
  kind: VoiceDeviceKind;

  /** Empty until the user allowed the browser to use devices of this kind. */
  name: string;
}

/** The most that a screen is shared in. */
export interface ScreenOptions {
  width: number;
  height: number;
  frameRate: number;
}

/**
 * Everything about voice that only a browser has. The rest of it runs anywhere, and a desktop app or a test can bring
 * its own.
 */
export interface VoiceBrowser {
  /** It reads the descriptions of connections more strictly than others. */
  isFirefox: boolean;

  /** Whether it can choose where sound comes out. */
  canChooseOutput: boolean;

  canShareScreen: boolean;

  /** The page was opened again, not for the first time. */
  isReload: () => boolean;

  createPeer: (options: RTCConfiguration & { encodedInsertableStreams?: boolean }) => RTCPeerConnection;
  createStream: (track: MediaStreamTrack) => MediaStream;

  openMicrophone: (constraints: MediaTrackConstraints) => Promise<MediaStreamTrack>;
  openCamera: (constraints: MediaTrackConstraints) => Promise<MediaStreamTrack>;

  /** Lets the user choose what to share. The sound is missing when they didn't want it, or the browser can't. */
  openScreen: (options: ScreenOptions) => Promise<{ video: MediaStreamTrack; audio: MediaStreamTrack | null }>;

  /** Another size or frame rate for a screen that's shared already. */
  resizeScreen: (track: MediaStreamTrack, options: ScreenOptions) => Promise<void>;

  /** `onBlocked` is for browsers that only play sound after the user clicked somewhere. */
  createPlayer: (track: MediaStreamTrack, onBlocked: () => void) => SoundPlayer;

  createMeter: (track: MediaStreamTrack) => SoundMeter;
  createGain: (track: MediaStreamTrack) => SoundGain;

  /** Call it in a click when the browser didn't allow sound before. */
  allowSound: () => Promise<void>;

  listDevices: () => Promise<VoiceDevice[]>;
  onDevicesChange: (run: () => void) => void;

  isVisible: () => boolean;
  onVisibilityChange: (run: () => void) => void;

  /** A picture of a video as the address of a JPEG, not larger than the size. Null when there's none yet. */
  captureFrame: (track: MediaStreamTrack, maxWidth: number, maxHeight: number) => Promise<string | null>;
}
