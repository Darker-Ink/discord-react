import { tokens, useImagePalette } from 'discord-mana';
import { getShownAvatarURL } from '@/features/settings/pages/profiles/lib/shownProfile';
import type { ProfileForm } from './useProfileForm';

const FALLBACK = tokens.unsafe_rawColors.PRIMARY_530.resolve({ saturation: 1 }).hex();
const SIZE = 80;

/** The colors that the avatar has most of, to choose from. */
export const useAvatarColors = (form: ProfileForm) => useImagePalette(getShownAvatarURL(form, SIZE), FALLBACK);
