import clsx from 'clsx';
import { Spinner } from 'discord-mana';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useVideoShown } from '@/features/call/hooks/useVideoShown';
import styles from './CallVideo.module.css';

/** `landscape` fills the tile too, but shows all of a picture that's higher than wide. */
export type VideoFit = 'contain' | 'cover' | 'landscape';

interface CallVideoProps {
  /** Null while it loads. */
  stream: MediaStream | null;

  /** Null for a camera. */
  streamKey: string | null;

  userId: string;
  fit?: VideoFit;

  /** People see themselves like in a mirror. */
  isMirrored?: boolean;

  isPaused?: boolean;
  onResize?: (width: number, height: number) => void;
  className?: string;

  /** Over the video. */
  children?: ReactNode;
}

/** Someone's camera or screen. Its sound is played by the connection. */
export const CallVideo = ({
  stream,
  streamKey,
  userId,
  fit = 'contain',
  isMirrored = false,
  isPaused = false,
  onResize,
  className,
  children,
}: CallVideoProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setLoading] = useState(true);
  const [isHigh, setHigh] = useState(false);

  useVideoShown(wrapperRef, streamKey, userId);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    setLoading(true);
    video.srcObject = stream;

    return () => {
      video.srcObject = null;
    };
  }, [stream]);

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
  }, [stream, isPaused]);

  const handleResize = () => {
    const { videoWidth: width = 0, videoHeight: height = 0 } = videoRef.current ?? {};

    setHigh(width < height);
    onResize?.(width, height);
  };

  return (
    <div ref={wrapperRef} className={clsx(styles.wrapper, className)}>
      <video
        ref={videoRef}
        className={clsx(
          styles.video,
          (fit === 'cover' || (fit === 'landscape' && !isHigh)) && styles.cover,
          isMirrored && styles.mirrored,
        )}
        autoPlay={!isPaused}
        muted
        playsInline
        onLoadedData={() => setLoading(false)}
        onResize={handleResize}
      />

      {children}

      {!isPaused && (
        <div className={clsx(styles.placeholder, isLoading && styles.loading)}>
          {isLoading && (
            <>
              <div className={styles.emptyPicture} />
              <Spinner className={styles.spinner} />
            </>
          )}
        </div>
      )}
    </div>
  );
};
