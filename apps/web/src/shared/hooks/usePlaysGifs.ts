import { useSyncExternalStore } from 'react';
import { useAnimationSetting } from './useAnimationSetting';

const subscribeToFocus = (onChange: () => void) => {
  window.addEventListener('focus', onChange);
  window.addEventListener('blur', onChange);

  return () => {
    window.removeEventListener('focus', onChange);
    window.removeEventListener('blur', onChange);
  };
};

/** GIFs play by themselves when the setting for it is on, and otherwise while the mouse is on them. */
export const usePlaysGifs = (isHovered: boolean) => {
  const isWindowFocused = useSyncExternalStore(subscribeToFocus, () => document.hasFocus());
  const autoPlays = useAnimationSetting('gifAutoPlay');

  return isWindowFocused && (isHovered || autoPlays);
};
