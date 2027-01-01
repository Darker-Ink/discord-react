import type { VideoLayer } from '@core/types';
import type { SinkWantsPayload } from '@core/voice/gateway/payloads';

/** Decides which videos a connection gets, and how good they are. */
export interface VideoWants {
  setAudio: (userId: string, ssrc: number) => void;
  setVideo: (userId: string, audioSsrc: number, layers: VideoLayer[]) => void;
  removeUser: (userId: string) => void;

  /** Something else is shown. */
  update: () => void;

  /** The connection works, so they can be sent. */
  start: () => void;

  /** Forgets everyone. */
  stop: () => void;
}

export interface ShownVideo {
  /** In pixels of the screen. */
  pixelCount: number;

  zoom: number;
}

/** What the user sees of a connection. */
export interface VideoView {
  /** Null where nobody is larger than the others. */
  focusedUserId: string | null;

  isPictureInPicture: boolean;

  /** False once the window was hidden for a while. */
  isVisible: boolean;

  /** By user. Null when the app doesn't say what it shows, then everything counts as shown. */
  shown: ReadonlyMap<string, ShownVideo> | null;

  isMuted: (userId: string) => boolean;
  isVideoDisabled: (userId: string) => boolean;
}

export interface VideoWantsHandlers {
  onChange: (wants: SinkWantsPayload) => void;

  /** Which of someone's videos to show. An ssrc of 0 is for none. */
  onUser: (userId: string, audioSsrc: number, videoSsrc: number) => void;
}
