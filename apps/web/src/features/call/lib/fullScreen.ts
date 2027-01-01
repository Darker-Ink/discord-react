import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  document.addEventListener('fullscreenchange', onChange);

  return () => document.removeEventListener('fullscreenchange', onChange);
};

export const useIsFullScreen = () => useSyncExternalStore(subscribe, () => document.fullscreenElement !== null);

export const leaveFullScreen = () => {
  if (document.fullscreenElement) {
    void document.exitFullscreen();
  }
};

/** The whole app goes there, so that menus and modals are still seen. */
export const toggleFullScreen = () => {
  if (document.fullscreenElement) {
    leaveFullScreen();
  } else {
    // Some browsers refuse. Then nothing happens, as with Discord's.
    document.documentElement.requestFullscreen().catch(() => undefined);
  }
};
