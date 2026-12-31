import type { User } from '@discord-react/core';
import { useProfileAssets } from 'discord-mana';

/** In pixels. */
export const SMALL_AVATAR_SIZE = 24;

/** The avatars of voice channels: they have no status, no decoration and don't move. */
export const useSmallAvatar = (user: User) => {
  return useProfileAssets().profileAvatarURL({ user, canAnimate: false, size: SMALL_AVATAR_SIZE });
};
