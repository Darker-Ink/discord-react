import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);

  return () => window.removeEventListener('resize', onChange);
};

/** In pixels. */
export const useWindowWidth = () => useSyncExternalStore(subscribe, () => window.innerWidth);

export const useWindowHeight = () => useSyncExternalStore(subscribe, () => window.innerHeight);
