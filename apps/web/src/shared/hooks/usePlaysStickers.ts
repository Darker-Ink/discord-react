import { StickerAnimation } from '@discord/core';
import { useAnimationSetting } from './useAnimationSetting';
import { useIsWindowFocused } from './useIsWindowFocused';

/** By the user's setting, stickers always move, only under the mouse, or never. */
export const usePlaysStickers = (isHovered: boolean) => {
  const isWindowFocused = useIsWindowFocused();
  const mode = useAnimationSetting('animateStickers');

  return (
    isWindowFocused && (mode === StickerAnimation.Always || (mode === StickerAnimation.OnInteraction && isHovered))
  );
};
