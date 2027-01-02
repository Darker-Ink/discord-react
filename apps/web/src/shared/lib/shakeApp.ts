import { isMotionReduced } from '@/shared/hooks/useReducedMotion';
import { shakeElement } from './shake';

let stop: (() => void) | undefined;

/** Shakes the whole window for a moment, when something isn't possible. */
export const shakeApp = () => {
  const root = document.getElementById('root');

  if (root && !isMotionReduced()) {
    stop?.();
    stop = shakeElement(root, { duration: 200, strength: 2 });
  }
};
