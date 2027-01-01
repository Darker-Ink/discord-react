import { animated } from '@react-spring/web';
import clsx from 'clsx';
import { useMergeRefs, useRenderWindow, useSpring } from 'discord-mana';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { snapWidth, type Corner } from '@/features/call/lib/floatingWindows';
import { getView } from '@/shared/lib/getView';
import styles from './CornerFrame.module.css';

/** The mouse has to move this far before it's not a click, in pixels. */
const DRAG_DISTANCE = 3;

/** A window that's thrown goes on for this long, in milliseconds. */
const THROW_TIME = 200;

const SPRING = { tension: 170, friction: 26 };

/** In pixels. */
export interface Edges {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface CornerFrameProps {
  corner: Corner;
  onCornerChange: (corner: Corner) => void;

  /** In pixels. */
  width: number;

  minWidth: number;
  maxWidth: number;
  onWidthChange: (width: number) => void;

  /** What it can move in, in pixels. */
  space: { width: number; height: number };

  /** How far from the sides it stays. */
  edges: Edges;

  className?: string;
  children: ReactNode;
}

const getPlace = (
  corner: Corner,
  size: DOMRectReadOnly,
  { space, edges }: Pick<CornerFrameProps, 'space' | 'edges'>,
) => ({
  x: corner.endsWith('left') ? edges.left : space.width - edges.right - size.width,
  y: corner.startsWith('top') ? edges.top : space.height - edges.bottom - size.height,
});

/** Something in a corner, which can be dragged to another one and made larger. */
export const CornerFrame = (props: CornerFrameProps) => {
  const { corner, onCornerChange, width, minWidth, maxWidth, onWidthChange, space, edges, className, children } = props;
  const view = useRenderWindow();
  const frameRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'move' | 'resize' | null>(null);
  const [resizedWidth, setResizedWidth] = useState<number | null>(null);
  const [place, placeApi] = useSpring(() => ({ x: 0, y: 0, config: SPRING }));
  const setFrame = useMergeRefs(frameRef);
  const maxFittingWidth = Math.min(maxWidth, Math.max(minWidth, space.width - edges.left - edges.right));
  const shownWidth = resizedWidth ?? Math.min(width, maxFittingWidth);

  const settle = (next: Corner, isAnimated: boolean) => {
    const size = frameRef.current?.getBoundingClientRect();

    if (size) {
      void placeApi.start({ ...getPlace(next, size, { space, edges }), immediate: !isAnimated });
    }
  };

  const settleRef = useRef(settle);

  useEffect(() => {
    settleRef.current = settle;
  });

  // Its height comes from what's in it.
  useEffect(() => {
    const frame = frameRef.current;

    if (!frame) {
      return;
    }

    const observer = new (getView(frame).ResizeObserver)(() => settleRef.current(corner, false));

    observer.observe(frame);

    return () => observer.disconnect();
  }, [corner]);

  useEffect(() => {
    settleRef.current(corner, false);

    // Not when it moved to another corner: then it's on its way there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space.width, space.height, edges.top, edges.bottom, edges.left, edges.right]);

  const startMove = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) {
      return;
    }

    const { pointerId, clientX: startX, clientY: startY } = event;
    const start = { x: place.x.get(), y: place.y.get() };
    const last = { x: startX, y: startY, time: performance.now() };
    const speed = { x: 0, y: 0 };
    let isMoving = false;

    const move = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== pointerId) {
        return;
      }

      const [dx, dy] = [next.clientX - startX, next.clientY - startY];

      if (!isMoving && Math.hypot(dx, dy) <= DRAG_DISTANCE) {
        return;
      }

      if (!isMoving) {
        isMoving = true;
        setDragging('move');
      }

      const now = performance.now();
      const time = now - last.time;

      if (time > 0) {
        speed.x = (next.clientX - last.x) / time;
        speed.y = (next.clientY - last.y) / time;
        Object.assign(last, { x: next.clientX, y: next.clientY, time: now });
      }

      void placeApi.start({ x: start.x + dx, y: start.y + dy, immediate: true });
    };

    const end = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== pointerId) {
        return;
      }

      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', end);
      view.removeEventListener('pointercancel', end);

      if (!isMoving) {
        return;
      }

      // The click that ends it isn't meant for what's in the window.
      view.addEventListener('click', (click) => click.stopPropagation(), { capture: true, once: true });
      setTimeout(() => setDragging(null));

      const size = frameRef.current?.getBoundingClientRect();
      const x = place.x.get() + (size?.width ?? 0) / 2 + THROW_TIME * speed.x;
      const y = place.y.get() + (size?.height ?? 0) / 2 + THROW_TIME * speed.y;
      const nextCorner: Corner = `${y > space.height / 2 ? 'bottom' : 'top'}-${x > space.width / 2 ? 'right' : 'left'}`;

      settle(nextCorner, true);
      onCornerChange(nextCorner);
    };

    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
  };

  const startResize = (event: PointerEvent<HTMLElement>) => {
    if (event.button === 0) {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging('resize');
    }
  };

  const resize = (event: PointerEvent<HTMLElement>) => {
    const frame = frameRef.current?.getBoundingClientRect();

    if (frame && event.currentTarget.hasPointerCapture(event.pointerId)) {
      const next = corner.endsWith('right') ? frame.right - event.clientX : event.clientX - frame.left;

      setResizedWidth(Math.max(minWidth, Math.min(maxFittingWidth, next)));
    }
  };

  const endResize = () => {
    setDragging(null);

    if (resizedWidth !== null) {
      onWidthChange(snapWidth(resizedWidth, minWidth, maxFittingWidth));
      setResizedWidth(null);
    }
  };

  return (
    <animated.div
      ref={setFrame}
      className={clsx(styles.frame, dragging === 'move' && styles.moving, className)}
      style={{ x: place.x, y: place.y, width: shownWidth }}
      onPointerDown={startMove}
      onDragStart={(event) => event.preventDefault()}
    >
      <div className={clsx(styles.content, dragging && styles.untouchable)}>{children}</div>

      <div
        className={clsx(styles.handle, styles[corner])}
        onPointerDown={startResize}
        onPointerMove={resize}
        onPointerUp={endResize}
        onPointerCancel={endResize}
      />
    </animated.div>
  );
};
