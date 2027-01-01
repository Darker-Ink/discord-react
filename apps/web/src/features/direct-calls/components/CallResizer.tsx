import type { PointerEvent, RefObject } from 'react';
import { getMaxCallHeight, MIN_CALL_HEIGHT, saveCallHeight } from '@/features/direct-calls/lib/callArea';
import styles from './CallResizer.module.css';

/** The edge between a call and the messages under it. */
export const CallResizer = ({ areaRef }: { areaRef: RefObject<HTMLElement | null> }) => {
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button === 0) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = ({ currentTarget, pointerId, clientY }: PointerEvent<HTMLElement>) => {
    if (areaRef.current && currentTarget.hasPointerCapture(pointerId)) {
      const height = clientY - areaRef.current.getBoundingClientRect().top;

      saveCallHeight(Math.round(Math.min(Math.max(height, MIN_CALL_HEIGHT), getMaxCallHeight(window.innerHeight))));
    }
  };

  return <div className={styles.handle} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} />;
};
