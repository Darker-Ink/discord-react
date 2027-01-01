import { useEffect } from 'react';

/** Fits a popout in the window again when `state` changes, because its size changes with it. */
export const useFittingPopout = (updatePosition: () => void, state: unknown) => {
  // The popout isn't there yet in a layout effect.
  useEffect(() => {
    updatePosition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the function is a new one every time.
  }, [state]);
};
