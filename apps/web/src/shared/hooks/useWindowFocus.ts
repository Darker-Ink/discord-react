import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('focus', onChange);
  window.addEventListener('blur', onChange);
  document.addEventListener('visibilitychange', onChange);

  return () => {
    window.removeEventListener('focus', onChange);
    window.removeEventListener('blur', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
};

/** Whether the user is looking at the app. */
export const useWindowFocus = () => {
  return useSyncExternalStore(subscribe, () => document.visibilityState === 'visible' && document.hasFocus());
};
