import clsx from 'clsx';
import type { ReactNode } from 'react';
import type { StreamZoom } from '@/features/call/hooks/useStreamZoom';
import { useZoomGestures } from '@/features/call/hooks/useZoomGestures';
import styles from './ZoomFrame.module.css';

/** Shows the part of a screen that the user zoomed in on. */
export const ZoomFrame = ({ zoom, children }: { zoom: StreamZoom; children: ReactNode }) => {
  const { level, pan, isZoomed, isDirect } = zoom;
  const gestures = useZoomGestures(zoom);

  return (
    <div className={clsx(styles.frame, isZoomed && styles.zoomed)} {...gestures}>
      <div
        className={clsx(styles.picture, !isDirect && styles.smooth)}
        style={{ transform: `translate(${pan.x * 100}%, ${pan.y * 100}%) scale(${level})` }}
      >
        {children}
      </div>
    </div>
  );
};
