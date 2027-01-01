import type { Powerup } from '@discord/core';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

/** Its picture, which moves while `isPlaying`. */
export const usePowerupImage = (
  { staticImageUrl, animatedImageUrl }: Pick<Powerup, 'staticImageUrl' | 'animatedImageUrl'>,
  isPlaying = true,
) => {
  const isStill = useReducedMotion() || !isPlaying;

  return isStill ? staticImageUrl : (animatedImageUrl ?? staticImageUrl);
};
