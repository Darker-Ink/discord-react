import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.navigation.addEventListener('currententrychange', onChange);

  return () => window.navigation.removeEventListener('currententrychange', onChange);
};

/** Where the history can go from here. */
export const useHistoryDirections = () => ({
  canGoBack: useSyncExternalStore(subscribe, () => window.navigation.canGoBack),
  canGoForward: useSyncExternalStore(subscribe, () => window.navigation.canGoForward),
});
