import type { ScreenDevice } from '@core/voice/engine/types';
import type { VideoFormat } from '@core/voice/media/types';
import type { NativeDesktopSource, NativeOptions } from './types';

/** What a connection sends. The module takes the sound and video itself, so it's only said what of it is on. */
export interface NativeSourceState {
  isMuted: boolean;

  /** For push to talk. */
  isKeyHeld: boolean;

  /** For priority speaker: others get quieter. */
  isPriorityKeyHeld: boolean;

  /** When the microphone is heard, see `getInputOptions`. */
  input: NativeOptions;

  isVideoOn: boolean;
  format: VideoFormat;
  desktop: NativeDesktopSource | null;
  device: ScreenDevice | null;

  /** Of the desktop or device. */
  hasSound: boolean;
}

export type NativeSource = ReturnType<typeof createNativeSource>;

export const createNativeSource = (initial: NativeSourceState) => {
  const listeners = new Set<(state: NativeSourceState, old: NativeSourceState) => void>();
  let state = initial;

  return {
    get: () => state,

    set: (change: Partial<NativeSourceState>) => {
      const old = state;

      state = { ...state, ...change };
      listeners.forEach((listener) => listener(state, old));
    },

    /** Returns how to stop. */
    subscribe: (listener: (state: NativeSourceState, old: NativeSourceState) => void) => {
      listeners.add(listener);

      return () => void listeners.delete(listener);
    },
  };
};
