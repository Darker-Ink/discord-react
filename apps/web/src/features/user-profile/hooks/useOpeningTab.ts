import { useState } from 'react';

interface OpeningTabOptions {
  isOwn: boolean;
  isLoading: boolean;
  hasActivity: boolean;
  hasWidgets: boolean;
  hasWishlist: boolean;
}

/** The tab that a full profile opens on. It's the wishlist of someone else when they have nothing else to show. */
export const useOpeningTab = ({ isOwn, isLoading, hasActivity, hasWidgets, hasWishlist }: OpeningTabOptions) => {
  const [isDecided, setIsDecided] = useState(false);
  const [opensWishlist, setOpensWishlist] = useState(false);

  // What changes later doesn't take the user to another tab.
  if (!isDecided && !isLoading) {
    setIsDecided(true);
    setOpensWishlist(!isOwn && hasWishlist && !hasWidgets && !hasActivity);
  }

  return opensWishlist ? ('WISHLIST' as const) : undefined;
};
