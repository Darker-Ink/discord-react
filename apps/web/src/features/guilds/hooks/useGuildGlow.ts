import { getGuildIconURL, useImagePalette, type APIGuildProfile } from 'discord-mana';

/** A gradient in the server's own color, or else in the colors of its icon. */
export const useGuildGlow = ({ id, icon_hash: icon, brand_color_primary: color }: APIGuildProfile) => {
  const [first, , third = 'var(--background-base-lowest)'] = useImagePalette(
    icon && !color ? getGuildIconURL({ id, icon, size: 40 }) : null,
    'var(--background-base-lower)',
  );

  return color
    ? `linear-gradient(-45deg, var(--border-subtle), ${color})`
    : `linear-gradient(-45deg, ${first}, ${third})`;
};
