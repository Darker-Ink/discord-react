import type { User } from '@discord/core';
import { useProfileAssets } from 'discord-mana';

/** In pixels. */
export const SMALL_AVATAR_SIZE = 24;

/** For avatars without a status or decoration that don't move. Some are shown smaller than this. */
export const useSmallAvatar = (user: User) => {
  return useProfileAssets().profileAvatarURL({ user, canAnimate: false, size: SMALL_AVATAR_SIZE });
};
