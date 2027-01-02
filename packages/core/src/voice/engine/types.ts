import type { ScreenChoice } from '@core/desktop';
import type { LevelListener } from '@core/types';
import type { MediaEnvironment, MediaConnection, MediaOptions, VideoFormat } from '@core/voice/media/types';
import type { VoiceDevice } from '@core/voice/browser';

/** The user's voice, whatever it's taken with. */
export interface Microphone {
  /** Opens it while the user is in a call. */
  setActive: (isActive: boolean) => void;

  /** Asks for it. Outside of a call it's closed again right away. */
  request: () => Promise<void>;

  /** Says how loud it is while it's open, in decibels from -100 to 0. Returns how to stop. */
  watchLevel: (onLevel: LevelListener) => () => void;

  /** For push to mute. Others don't see it. */
  setMuteKeyHeld: (isHeld: boolean) => void;

  /** For push to talk. */
  setKeyHeld: (isHeld: boolean) => void;

  /** Others get quieter while this is on. Only the desktop app can do it. */
  setPriorityKeyHeld?: (isHeld: boolean) => void;
}

/** A camera or capture card that's shared like a screen. */
export interface ScreenDevice {
  cameraId: string;

  /** Where its sound comes from. */
  microphoneId: string | null;
}

export interface ScreenSettings {
  format: VideoFormat;

  /** Whether others hear it. The user can change that later. */
  hasSound: boolean;

  device?: ScreenDevice;

  /** What the user picked in the desktop app. Browsers ask for it themselves. */
  choice?: ScreenChoice;
}

export type ConnectWith = (environment: MediaEnvironment, options: MediaOptions) => MediaConnection;

/** What the user shares. */
export interface Screen {
  /** Sends it. */
  connect: ConnectWith;

  /** What the user sees of it. Null where the connection reports it, like the videos of others. */
  getVideo: () => MediaStream | null;

  stop: () => void;

  /** Asks again, and shares that instead. What was shared goes on when they change their mind. */
  change: (settings: ScreenSettings) => Promise<void>;

  /** There's something to hear, whether it's sent or not. */
  canHaveSound: () => boolean;

  update: (settings: Pick<ScreenSettings, 'format' | 'hasSound'>) => Promise<void>;
}

export interface CameraPreview {
  stream: MediaStream;
  stop: () => void;
}

interface MicrophoneTestOptions {
  /** Plays it back to the user. */
  isHeard: boolean;

  /** From -100 to 0. */
  onLevel: LevelListener;
}

/**
 * What calls are made with: the browser's own WebRTC, or Discord's voice module in the desktop app. It follows the
 * user's voice settings by itself.
 */
export interface VoiceEngine {
  microphone: Microphone;

  /** Something other than the user's own state decides whether they can speak, and it changed. */
  updateMute: () => void;

  /** Gets end-to-end encryption ready. Returns the newest version of it that works, or 0 without one. */
  loadEncryption: () => Promise<number>;

  /** Browsers on phones can't. */
  canShareScreen: boolean;

  /** It finds out by itself from when on the user is heard. */
  hasAutomaticThreshold: boolean;

  /** In frames of sound. The voice server waits that long before it counts the user as silent. */
  getSpeakingDelay: () => number;

  /** The user's voice and camera. */
  connectVoice: ConnectWith;

  /** To see what someone else shares. */
  connectViewer: ConnectWith;

  /** Rejects when the user doesn't want to. `onEnd` is for when the system stops it. */
  openScreen: (settings: ScreenSettings, onEnd: () => void) => Promise<Screen>;

  listDevices: () => Promise<VoiceDevice[]>;
  onDevicesChange: (run: () => void) => void;

  /** Opens the microphone outside of a call. Throws when the user doesn't allow it. Returns how to stop. */
  testMicrophone: (options: MicrophoneTestOptions) => Promise<() => void>;

  /** Throws when the user doesn't allow it. */
  previewCamera: () => Promise<CameraPreview>;

  /** Call it in a click, for browsers that don't play sound before one. */
  allowSound: () => Promise<void>;
}
