import { useRenderWindow } from 'discord-mana';
import { useCallback, useSyncExternalStore } from 'react';

const useSize = (side: 'innerWidth' | 'innerHeight') => {
  const view = useRenderWindow();

  const subscribe = useCallback(
    (onChange: () => void) => {
      view.addEventListener('resize', onChange);

      return () => view.removeEventListener('resize', onChange);
    },
    [view],
  );

  return useSyncExternalStore(subscribe, () => view[side]);
};

/** In pixels. */
export const useWindowWidth = () => useSize('innerWidth');

export const useWindowHeight = () => useSize('innerHeight');
