import { useEffect, type RefObject } from 'react';

/** Plays what someone sends. */
export const useVideoStream = (
  videoRef: RefObject<HTMLVideoElement | null>,
  stream: MediaStream | null,
  isPaused: boolean,
) => {
  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.srcObject = stream;

    return () => {
      video.srcObject = null;
    };
  }, [videoRef, stream]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !stream) {
      return;
    }

    if (isPaused) {
      video.pause();
    } else {
      // It fails when something else is loaded meanwhile, and that plays by itself.
      video.play().catch(() => undefined);
    }
  }, [videoRef, stream, isPaused]);
};
