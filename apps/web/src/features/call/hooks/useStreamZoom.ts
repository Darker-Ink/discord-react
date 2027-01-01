import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HoldContext } from '@/features/call/lib/idle';
import { CENTER, clamp, clampPan, MAX_ZOOM, MIN_ZOOM, type Point } from '@/features/call/lib/streamZoom';

/** How long the controls stay after the last change, in milliseconds. */
const ACTIVE_DURATION = 2000;

/** Until then, a change is still part of the same movement. */
const DIRECT_DURATION = 100;

const DEFAULT_RATIO = 16 / 9;

interface View {
  level: number;
  pan: Point;
}

interface ZoomOptions {
  /** What's there stays where it is. */
  around?: Point;

  /** It follows the mouse instead of moving there smoothly. */
  isDirect?: boolean;
}

/** True from a call of `start` until nobody called it for a while. */
const useRecently = (duration: number) => {
  const [isRecent, setRecent] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setRecent(false), duration);
    setRecent(true);
  }, [duration]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return [isRecent, start] as const;
};

/** Which part of a shared screen is shown, and how large. */
export const useStreamZoom = () => {
  const [{ level, pan }, setView] = useState<View>({ level: MIN_ZOOM, pan: CENTER });
  const [ratio, setRatio] = useState(DEFAULT_RATIO);
  const [isActive, startActive] = useRecently(ACTIVE_DURATION);
  const [isDirect, startDirect] = useRecently(DIRECT_DURATION);
  const hold = use(HoldContext);

  const zoomBy = useCallback(
    (getLevel: (level: number) => number, { around = CENTER, isDirect: isFollowing = false }: ZoomOptions = {}) => {
      const release = hold();

      release();
      startActive();

      if (isFollowing) {
        startDirect();
      }

      setView((view) => {
        const next = clamp(getLevel(view.level), MIN_ZOOM, MAX_ZOOM);
        const factor = next / view.level;

        const moved = {
          x: (view.pan.x - around.x) * factor + around.x,
          y: (view.pan.y - around.y) * factor + around.y,
        };

        return { level: next, pan: clampPan(moved, next) };
      });
    },
    [hold, startActive, startDirect],
  );

  const panTo = useCallback(
    (getPan: (level: number) => Point) => {
      startDirect();
      setView((view) => ({ ...view, pan: clampPan(getPan(view.level), view.level) }));
    },
    [startDirect],
  );

  return useMemo(
    () => ({
      level,
      pan,

      /** Of the picture. */
      ratio,

      isZoomed: level > MIN_ZOOM,

      /** It changed a moment ago. */
      isActive,

      /** It follows the mouse, so it shouldn't move smoothly. */
      isDirect,

      zoomBy,
      panTo,
      setRatio,
    }),
    [level, pan, ratio, isActive, isDirect, zoomBy, panTo],
  );
};

export type StreamZoom = ReturnType<typeof useStreamZoom>;
