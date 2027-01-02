import { useCallback, type RefObject } from 'react';

/** After this many pixels the header isn't see-through anymore. */
const FILL_DISTANCE = 100;

/** Fills the header over a banner as the page under it scrolls. */
export const useHeaderFill = (headerRef: RefObject<HTMLElement | null>) => {
  return useCallback(
    (scrollTop: number) => {
      headerRef.current?.style.setProperty('--discovery-header-fill', `${Math.min(scrollTop / FILL_DISTANCE, 1)}`);
    },
    [headerRef],
  );
};
