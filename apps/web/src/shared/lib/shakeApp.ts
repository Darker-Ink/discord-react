import { accessibility } from '@discord/settings';
import { shakeElement } from './shake';

const isMotionReduced = () => {
  const chosen = accessibility.get('reducedMotion');

  return chosen === 'auto' ? matchMedia('(prefers-reduced-motion: reduce)').matches : chosen === 'reduce';
};

let stop: (() => void) | undefined;

/** Shakes the whole window for a moment, when something isn't possible. */
export const shakeApp = () => {
  const root = document.getElementById('root');

  if (root && !isMotionReduced()) {
    stop?.();
    stop = shakeElement(root, { duration: 200, strength: 2 });
  }
};
