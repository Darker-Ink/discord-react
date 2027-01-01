import { findProfile, getUserSetting, getWishlistId, isFriend, isWishlistShown, isWishlistUnseen } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Someone's wishlist. It loads it with their profile, which says whether they have one. */
export const useWishlist = (userId: string) => {
  const isOwn = useCurrentUser()?.id === userId;
  const profile = useClientStore('profiles', (state) => findProfile(state, userId));
  const wishlistId = getWishlistId(profile);
  const loadable = useClientStore('wishlists', ({ wishlists }) => (wishlistId ? wishlists[wishlistId] : undefined));
  const isUserFriend = useClientStore('relationships', (state) => isFriend(state, userId));

  const settings = useClientStore('userSettings', (state) => state.settings);
  const restrictedGuildIds = getUserSetting(settings, 'restrictedGuildIds');

  const wishlist = loadable?.value ?? null;
  const isOld = loadable?.loadedAt === 0;

  useEffect(() => {
    if (wishlistId) {
      void client.wishlists.load(userId);
    }
  }, [userId, wishlistId, profile, isOld]);

  return {
    isOwn,
    profile,
    wishlist,
    isLoading: !profile || (wishlistId !== null && (!loadable || loadable.isLoading)),
    hasFailed: !wishlist && Boolean(loadable?.error),
    isShown: isOwn || isWishlistShown(profile, wishlist, { isFriend: isUserFriend, restrictedGuildIds }),
    isUnseen: !isOwn && isWishlistUnseen(profile),
  };
};
