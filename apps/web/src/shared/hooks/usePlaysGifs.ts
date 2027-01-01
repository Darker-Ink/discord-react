import { useContext, useSyncExternalStore } from 'react';
import { getUserSetting } from '@discord/core';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useClientStore } from './useClientStore';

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
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isWindowFocused = useSyncExternalStore(subscribeToFocus, () => document.hasFocus());
  const autoPlays = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'gifAutoPlay'));

  return isWindowFocused && (isHovered || (autoPlays && !reducedMotion.enabled));
};
