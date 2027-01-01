import { StickerAnimation } from '@discord/core';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext } from 'react';
import { useAccountSetting } from './useAccountSetting';
import { useIsWindowFocused } from './useIsWindowFocused';

/** By the user's setting, stickers always move, only under the mouse, or never. */
export const usePlaysStickers = (isHovered: boolean) => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isWindowFocused = useIsWindowFocused();
  const setting = useAccountSetting('animateStickers');
  const mode = reducedMotion.enabled && setting === StickerAnimation.Always ? StickerAnimation.OnInteraction : setting;

  return (
    isWindowFocused && (mode === StickerAnimation.Always || (mode === StickerAnimation.OnInteraction && isHovered))
  );
};
