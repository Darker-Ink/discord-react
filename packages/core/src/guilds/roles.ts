import type { Role } from '@core/types';

/** The colors of a role's name, first to last. One for a plain color, more for a gradient, none for the default. */
export const getRoleColors = ({ color, colors }: Pick<Role, 'color' | 'colors'>) => {
  const primary = colors?.primary_color ?? color;
  const all = [primary, colors?.secondary_color, colors?.tertiary_color];

  // Without a main color there's no gradient either. 0 is black in the others, and means no color in the first.
  return primary ? all.filter((value) => typeof value === 'number') : [];
};

/** What's shown beside names: an emoji, or a picture from the CDN. An emoji wins when there are both. */
export const getRoleIcon = ({ unicode_emoji: emoji, icon }: Pick<Role, 'icon' | 'unicode_emoji'>) => {
  if (emoji) {
    return { type: 'emoji' as const, emoji };
  }

  return icon ? { type: 'image' as const, hash: icon } : null;
};
