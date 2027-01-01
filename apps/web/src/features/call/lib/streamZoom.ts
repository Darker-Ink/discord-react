export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;

/** From the middle of the tile. 1 is the width or height of it. */
export interface Point {
  x: number;
  y: number;
}

export const CENTER: Point = { x: 0, y: 0 };

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Keeps the edges of the picture outside of the tile. */
export const clampPan = ({ x, y }: Point, level: number): Point => {
  const max = (level - 1) / 2;

  return { x: clamp(x, -max, max), y: clamp(y, -max, max) };
};

/** Where the mouse is over an element. */
export const getPoint = (element: HTMLElement, { clientX, clientY }: { clientX: number; clientY: number }): Point => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { x: (clientX - left) / width - 0.5, y: (clientY - top) / height - 0.5 };
};
