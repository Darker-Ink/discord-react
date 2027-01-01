import { useEffect, useRef, type MouseEvent, type PointerEvent, type WheelEvent } from 'react';
import { clamp, getPoint, type Point } from '@/features/call/lib/streamZoom';
import type { StreamZoom } from './useStreamZoom';

/** In milliseconds. Wheels send more than what can be drawn. */
const WHEEL_INTERVAL = 40;

/** For one step of a wheel. */
const WHEEL_FACTOR = 1.1;

/** In pixels. */
const WHEEL_STEP = 100;

/** Holding the mouse for this long isn't a click anymore, in milliseconds. */
const CLICK_DURATION = 500;

interface Drag {
  mouse: Point;
  pan: Point;
  time: number;
  hasMoved: boolean;
}

/** Zooms with the wheel, and moves what's zoomed with the mouse. */
export const useZoomGestures = ({ pan, isZoomed, zoomBy, panTo }: StreamZoom) => {
  const dragRef = useRef<Drag>(null);
  const wheelRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return {
    onWheel: (event: WheelEvent<HTMLElement>) => {
      const around = getPoint(event.currentTarget, event);

      wheelRef.current -= event.deltaY * (event.deltaMode === 0 ? 1 : WHEEL_STEP);

      timerRef.current ??= setTimeout(() => {
        const steps = clamp(wheelRef.current / WHEEL_STEP, -1, 1);

        wheelRef.current = 0;
        timerRef.current = undefined;
        zoomBy((level) => level * WHEEL_FACTOR ** steps, { around, isDirect: true });
      }, WHEEL_INTERVAL);
    },

    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      dragRef.current = null;

      if (isZoomed && event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { mouse: getPoint(event.currentTarget, event), pan, time: Date.now(), hasMoved: false };
      }
    },

    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;

      if (drag && event.buttons & 1) {
        const mouse = getPoint(event.currentTarget, event);

        drag.hasMoved = true;
        panTo(() => ({ x: drag.pan.x + mouse.x - drag.mouse.x, y: drag.pan.y + mouse.y - drag.mouse.y }));
      }
    },

    /** The end of a drag isn't a click on the tile. */
    onClick: (event: MouseEvent) => {
      const drag = dragRef.current;

      if (drag && (drag.hasMoved || Date.now() - drag.time >= CLICK_DURATION)) {
        event.stopPropagation();
      }
    },
  };
};
