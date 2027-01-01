import { useCallback, useSyncExternalStore } from 'react';
import { useRenderWindow } from '../Popout/windowDispatch';

// Whether the window around the component has focus. Discord pauses ambient animations (spinners, for one) while it
// doesn't.
export const useWindowFocused = () => {
  const view = useRenderWindow();
  const subscribe = useCallback(
    (onChange: () => void) => {
      view.addEventListener('focus', onChange);
      view.addEventListener('blur', onChange);
      return () => {
        view.removeEventListener('focus', onChange);
        view.removeEventListener('blur', onChange);
      };
    },
    [view],
  );
  return useSyncExternalStore(
    subscribe,
    () => view.document.hasFocus(),
    () => true,
  );
};
