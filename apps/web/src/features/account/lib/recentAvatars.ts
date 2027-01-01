import { intl, t } from '@discord/i18n';
import type { RecentAvatar } from '@discord/core';
import { getImageURL } from '@/shared/lib/cdn';
import { UserError } from '@/features/modals';

interface AvatarImageOptions {
  size: number;

  /** Only for avatars that move. */
  isPlaying?: boolean;
}

export const getRecentAvatarUrl = (
  userId: string,
  { id, storage_hash: hash }: RecentAvatar,
  { size, isPlaying = false }: AvatarImageOptions,
) => {
  return getImageURL(`avatars/${userId}/archived/${id}`, hash, { size, isAnimated: isPlaying });
};

/** Downloads it, so it can be edited again. */
export const downloadRecentAvatar = async (userId: string, avatar: RecentAvatar) => {
  const response = await fetch(getRecentAvatarUrl(userId, avatar, { size: 1024, isPlaying: true }));

  if (!response.ok) {
    throw new UserError(intl.string(t.FILE_PICKER_ERROR_DESCRIPTION));
  }

  const blob = await response.blob();

  // The description is a name and the day it was added, like "cat, added January 1".
  const [name] = (avatar.description ?? intl.string(t.USER_SETTINGS_AVATAR)).split(',');

  return new File([blob], `${name}.webp`, { type: blob.type });
};
