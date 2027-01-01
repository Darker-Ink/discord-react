import clsx from 'clsx';
import { Spinner } from 'discord-mana';
import { useRef, useState, type ReactNode } from 'react';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { useVideoShown } from '@/features/call/hooks/useVideoShown';
import { useVideoStream } from '@/features/call/hooks/useVideoStream';
import { MIN_ZOOM } from '@/features/call/lib/streamZoom';
import { ZoomFrame } from './ZoomFrame';
import styles from './CallVideo.module.css';

/** `landscape` fills the tile too, but shows all of a picture that's higher than wide. */
export type VideoFit = 'contain' | 'cover' | 'landscape';

interface CallVideoProps {
  /** Null while there's nothing to load yet. */
  stream: MediaStream | null;

  /** Null for a camera. */
  streamKey: string | null;

  userId: string;
  fit?: VideoFit;

  /** People see themselves like in a mirror. */
  isMirrored?: boolean;

  isPaused?: boolean;

  /** Without it, it can't be zoomed. */
  zoom?: StreamZoom;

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
  zoom,
  onResize,
  className,
  children,
}: CallVideoProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadedStream, setLoadedStream] = useState<MediaStream | null>(null);
  const isLoading = !stream || loadedStream !== stream;
  const [isHigh, setHigh] = useState(false);

  /** Nothing says that a screen is on its way until its video is there. */
  const isScreen = streamKey !== null;

  useVideoShown(wrapperRef, streamKey, userId, zoom?.level ?? MIN_ZOOM);

  useVideoStream(videoRef, stream, isPaused);

  const handleResize = () => {
    const { videoWidth: width = 0, videoHeight: height = 0 } = videoRef.current ?? {};

    setHigh(width < height);

    if (width > 0 && height > 0) {
      zoom?.setRatio(width / height);
    }

    onResize?.(width, height);
  };

  const video = (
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
      onLoadedData={() => setLoadedStream(stream)}
      onResize={handleResize}
    />
  );

  return (
    <div ref={wrapperRef} className={clsx(styles.wrapper, isScreen && styles.screen, className)}>
      {zoom ? <ZoomFrame zoom={zoom}>{video}</ZoomFrame> : video}
      {children}

      {!isPaused && (stream || !isScreen) && (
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
