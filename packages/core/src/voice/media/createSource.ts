import type { LocalSource, VideoFormat } from './types';

/** The tracks that a connection sends, and everyone who wants to know about them. */
export const createSource = (format: VideoFormat) => {
  const listeners = new Set<() => void>();
  let tracks: Record<'audio' | 'video', MediaStreamTrack | null> = { audio: null, video: null };
  let isSpeaking = false;

  const source: LocalSource = {
    getTrack: (kind) => tracks[kind],
    isSpeaking: () => isSpeaking,
    getFormat: () => format,

    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
  };

  return {
    source,

    setTracks: (change: Partial<typeof tracks>) => {
      tracks = { ...tracks, ...change };
      listeners.forEach((listener) => listener());
    },

    setSpeaking: (next: boolean) => {
      if (next !== isSpeaking) {
        isSpeaking = next;
        listeners.forEach((listener) => listener());
      }
    },
  };
};
