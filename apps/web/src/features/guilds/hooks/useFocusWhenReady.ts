import { useEffect, useRef } from 'react';

/** Focusing something in a slide that's still moving breaks the animation, so this waits for it. */
export const useFocusWhenReady = <Target extends HTMLElement>(isReady: boolean) => {
  const ref = useRef<Target>(null);

  useEffect(() => {
    if (isReady) {
      ref.current?.focus({ preventScroll: true });
    }
  }, [isReady]);

  return ref;
};
