import { UserError } from '@/features/modals';
import { request } from '@/shared/lib/request';

export interface RecentAvatar {
  id: string;
  storage_hash: string;
  description?: string | null;
}

/** How many Discord keeps. */
export const MAX_RECENT_AVATARS = 6;

export const getRecentAvatars = async () => {
  const { avatars } = await request<{ avatars: RecentAvatar[] }>('GET', '/users/@me/avatars');

  return avatars;
};

export const removeRecentAvatar = (id: string) => request('DELETE', `/users/@me/avatars/${id}`);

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
  const animated = isPlaying && hash.startsWith('a_') ? '&animated=true' : '';

  return `https://cdn.discordapp.com/users/${userId}/avatars/${id}/${hash}.webp?size=${size}${animated}`;
};

/** Downloads it, so it can be edited again. */
export const downloadRecentAvatar = async (userId: string, avatar: RecentAvatar) => {
  const response = await fetch(getRecentAvatarUrl(userId, avatar, { size: 1024, isPlaying: true }));

  if (!response.ok) {
    throw new UserError('Something went wrong getting your file. Please try again.');
  }

  const blob = await response.blob();

  return new File([blob], avatar.description ?? 'Avatar', { type: blob.type });
};
