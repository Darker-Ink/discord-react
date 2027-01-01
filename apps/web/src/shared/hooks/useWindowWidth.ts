import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);

  return () => window.removeEventListener('resize', onChange);
};

const getWidth = () => window.innerWidth;

/** In pixels. */
export const useWindowWidth = () => useSyncExternalStore(subscribe, getWidth);
