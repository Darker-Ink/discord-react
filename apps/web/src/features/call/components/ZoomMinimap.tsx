import clsx from 'clsx';
import { useRef, type PointerEvent } from 'react';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { useVideoStream } from '@/features/call/hooks/useVideoStream';
import { getPoint } from '@/features/call/lib/streamZoom';
import styles from './ZoomMinimap.module.css';

/** In pixels. */
const HEIGHT = 120;

/** Very wide screens don't get more room than this. */
const MAX_RATIO = 32 / 9;

interface ZoomMinimapProps {
  zoom: StreamZoom;
  stream: MediaStream;
  isPaused: boolean;
}

/** The whole screen, with a frame around the part that's shown. Dragging the frame moves it. */
export const ZoomMinimap = ({ zoom, stream, isPaused }: ZoomMinimapProps) => {
  const { level, pan, ratio, isDirect, panTo } = zoom;
  const videoRef = useRef<HTMLVideoElement>(null);

  useVideoStream(videoRef, stream, isPaused);

  const move = (event: PointerEvent<HTMLElement>) => {
    const { x, y } = getPoint(event.currentTarget, event);

    panTo((current) => ({ x: -x * current, y: -y * current }));
  };

  const getStart = (offset: number) => `${100 * (0.5 - (offset + 0.5) / level)}%`;

  return (
    <div
      className={styles.minimap}
      style={{ width: HEIGHT * Math.min(ratio, MAX_RATIO), height: HEIGHT }}
      onPointerDown={(event) => {
        if (event.button === 0) {
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event);
        }
      }}
      onPointerMove={(event) => {
        if (event.buttons & 1) {
          move(event);
        }
      }}
    >
      <video ref={videoRef} className={styles.video} autoPlay={!isPaused} muted playsInline />

      <div
        className={clsx(styles.shown, !isDirect && styles.smooth)}
        style={{ left: getStart(pan.x), top: getStart(pan.y), width: `${100 / level}%`, height: `${100 / level}%` }}
      />
    </div>
  );
};
