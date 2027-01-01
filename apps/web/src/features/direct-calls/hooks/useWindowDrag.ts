import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Position } from '@/features/direct-calls/lib/windowPosition';

/** In pixels. A click moves the mouse a little too. */
const MIN_DISTANCE = 3;

const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

interface WindowDragOptions {
  start: Position;
  onDrop: (position: Position) => void;
}

/** Lets the user move something around in the app's window, but not out of it. */
export const useWindowDrag = <Target extends HTMLElement>({ start, onDrop }: WindowDragOptions) => {
  const ref = useRef<Target>(null);
  const [position, setPosition] = useState(start);

  const keepInside = ({ x, y }: Position): Position => {
    const { offsetWidth = 0, offsetHeight = 0 } = ref.current ?? {};

    return { x: clamp(x, window.innerWidth - offsetWidth), y: clamp(y, window.innerHeight - offsetHeight) };
  };

  useEffect(() => {
    const update = () => setPosition(keepInside);

    update();
    window.addEventListener('resize', update);

    return () => window.removeEventListener('resize', update);
  }, []);

  const onPointerDown = (down: PointerEvent) => {
    if (down.button !== 0) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    let dropped: Position | null = null;

    window.addEventListener(
      'pointermove',
      (move) => {
        const [x, y] = [move.clientX - down.clientX, move.clientY - down.clientY];

        if (dropped || Math.hypot(x, y) >= MIN_DISTANCE) {
          dropped = keepInside({ x: position.x + x, y: position.y + y });
          setPosition(dropped);
        }
      },
      { signal },
    );

    const stop = () => {
      controller.abort();

      if (dropped) {
        onDrop(dropped);
      }
    };

    window.addEventListener('pointerup', stop, { signal });
    window.addEventListener('pointercancel', stop, { signal });
  };

  return { ref, style: { left: position.x, top: position.y }, onPointerDown };
};
