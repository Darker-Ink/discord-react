import type { CaptureError } from '@core/types';
import { getCaptureError } from './captureError';

interface CaptureOptions {
  open: () => Promise<MediaStreamTrack>;

  /** Null when it's off. */
  onTrack: (track: MediaStreamTrack | null) => void;

  /** Null when it worked. */
  onError: (error: CaptureError | null) => void;
}

/** Opens a microphone or camera, and makes sure that only the last one that was asked for stays open. */
export const createCapture = ({ open, onTrack, onError }: CaptureOptions) => {
  let track: MediaStreamTrack | null = null;

  /** Changes with every call, so an answer that's late can be told apart. */
  let attempt = 0;

  const setTrack = (next: MediaStreamTrack | null) => {
    const old = track;

    track = next;
    onTrack(next);
    old?.stop();
  };

  const stop = () => {
    attempt += 1;

    if (track) {
      setTrack(null);
    }
  };

  return {
    /** Opens it, or opens it again with other settings. What's there stays until the new one works. */
    start: async () => {
      attempt += 1;

      const current = attempt;

      try {
        const next = await open();

        if (current !== attempt) {
          next.stop();

          return;
        }

        // It was unplugged.
        next.addEventListener('ended', () => {
          if (track === next) {
            stop();
            onError('not-found');
          }
        });

        setTrack(next);
        onError(null);
      } catch (error) {
        if (current === attempt) {
          stop();
          onError(getCaptureError(error));
        }
      }
    },

    stop,
  };
};
