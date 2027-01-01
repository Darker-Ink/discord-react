import { useRenderWindow } from 'discord-mana';
import { useCallback, useSyncExternalStore } from 'react';

const leave = (page: Document) => {
  if (page.fullscreenElement) {
    void page.exitFullscreen();
  }
};

/** Of the window around it. */
export const useFullScreen = () => {
  const { document: page } = useRenderWindow();

  const subscribe = useCallback(
    (onChange: () => void) => {
      page.addEventListener('fullscreenchange', onChange);

      return () => page.removeEventListener('fullscreenchange', onChange);
    },
    [page],
  );

  const isFullScreen = useSyncExternalStore(subscribe, () => page.fullscreenElement !== null);
  const leaveFullScreen = useCallback(() => leave(page), [page]);

  /** The whole app goes there, so that menus and modals are still seen. */
  const toggleFullScreen = () => {
    if (page.fullscreenElement) {
      leave(page);
    } else {
      // Some browsers refuse. Then nothing happens, as with Discord's.
      page.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  return { isFullScreen, leaveFullScreen, toggleFullScreen };
};
