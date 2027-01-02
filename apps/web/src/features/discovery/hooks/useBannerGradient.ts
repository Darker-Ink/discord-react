import { useImagePalette } from 'discord-mana';
import { getOtherColor } from '@/features/discovery/lib/getOtherColor';

const UNKNOWN = 'transparent';

/** What apps without a banner have in its place, in the colors of a picture. Null until they're known. */
export const useBannerGradient = (picture: string) => {
  const [color = UNKNOWN] = useImagePalette(picture, UNKNOWN);

  return color === UNKNOWN ? null : `linear-gradient(45deg, ${color}, ${getOtherColor(color)})`;
};
