export interface ShakeOptions {
  duration: number;

  /** In pixels. */
  strength: number;
}

const getOffset = (strength: number) => `${(Math.random() * 2 - 1) * strength}px`;

/** Shakes an element. Gives back what stops it. */
export const shakeElement = (element: HTMLElement, { duration, strength }: ShakeOptions) => {
  const end = performance.now() + duration;
  let isMoving = false;
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    element.style.transform = '';
  };

  const move = () => {
    if (performance.now() >= end) {
      stop();

      return;
    }

    // Every second frame is enough to look like shaking.
    isMoving = !isMoving;

    if (isMoving) {
      element.style.transform = `translate(${getOffset(strength)}, ${getOffset(strength)})`;
    }

    frame = requestAnimationFrame(move);
  };

  frame = requestAnimationFrame(move);

  return stop;
};
