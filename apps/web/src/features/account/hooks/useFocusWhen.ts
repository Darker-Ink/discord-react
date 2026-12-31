import { useEffect, useRef } from 'react';

/** Focuses the element with this ref once `isReady` is true, like when a slide has stopped moving. */
export const useFocusWhen = <Target extends HTMLElement = HTMLInputElement>(isReady: boolean) => {
  const ref = useRef<Target>(null);

  useEffect(() => {
    if (isReady) {
      ref.current?.focus();
    }
  }, [isReady]);

  return ref;
};
