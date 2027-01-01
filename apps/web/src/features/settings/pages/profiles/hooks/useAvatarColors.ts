import { tokens, useImagePalette } from 'discord-mana';
import { useMemo } from 'react';
import { getShownAvatarURL } from '@/features/settings/pages/profiles/lib/shownProfile';
import { suggestColors } from '@/features/settings/pages/profiles/lib/suggestColors';
import type { ProfileForm } from './useProfileForm';

const FALLBACK = tokens.unsafe_rawColors.PRIMARY_530.resolve({ saturation: 1 }).hex();
const SIZE = 80;

/** The two colors that the avatar has most of, and some that go well with them. */
export const useAvatarColors = (form: ProfileForm) => {
  const [first, second = first] = useImagePalette(getShownAvatarURL(form, SIZE), FALLBACK);

  return useMemo(() => [first, second, ...suggestColors(first)], [first, second]);
};
