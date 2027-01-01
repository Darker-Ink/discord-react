import type { APIProfileUser } from 'discord-mana';
import type { ReactNode } from 'react';
import { WishlistTab } from '@/features/wishlist/components/WishlistTab';
import { useWishlist } from './useWishlist';

interface WishlistTabState {
  /** Undefined when the user can't see one. */
  content?: ReactNode;

  /** Something in it is new to the user. */
  isUnseen: boolean;

  isLoading: boolean;
}

/** The wishlist for someone's full profile. `onError` is called when a change couldn't be saved. */
export const useWishlistTab = (owner: APIProfileUser, onError: () => void): WishlistTabState => {
  const { isOwn, isShown, isUnseen, isLoading, hasFailed, profile, wishlist } = useWishlist(owner.id);

  return {
    content:
      isShown && !owner.bot ? (
        hasFailed ? null : (
          <WishlistTab owner={owner} isOwn={isOwn} profile={profile} wishlist={wishlist} onError={onError} />
        )
      ) : undefined,
    isUnseen: isShown && isUnseen,
    isLoading,
  };
};
