import {
  getNewWishlistItems,
  getWishlistSeenAt,
  getWishlistSettings,
  WishlistVisibility,
  type Profile,
  type Wishlist,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, UserProfileTabScroller, type APIProfileUser } from 'discord-mana';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';
import { OwnWishlistGrid } from './OwnWishlistGrid';
import { WishlistGrid } from './WishlistGrid';
import { WishlistHeader } from './WishlistHeader';
import styles from './WishlistTab.module.css';

interface WishlistTabProps {
  owner: APIProfileUser;
  isOwn: boolean;
  profile: Profile | null;
  wishlist: Wishlist | null;

  /** Something couldn't be saved. */
  onError: () => void;
}

/** What someone would like to have, on their full profile. */
export const WishlistTab = ({ owner, isOwn, profile, wishlist, onError }: WishlistTabProps) => {
  // What's new stays marked until the tab is opened again.
  const [seenAt] = useState(() => getWishlistSeenAt(profile));
  const settings = getWishlistSettings(profile);
  const items = wishlist?.wishlist_items ?? [];

  useEffect(() => {
    if (!isOwn && wishlist) {
      void client.wishlists.markSeen(owner.id);
    }
  }, [isOwn, wishlist, owner.id]);

  if (!wishlist || items.length === 0) {
    return (
      <UserProfileTabScroller>
        <div className={styles.empty}>
          <Heading variant="heading-sm/medium" color="text-strong">
            {intl.string(t.WISHLIST_EMPTY_STATE_TITLE)}
          </Heading>
        </div>
      </UserProfileTabScroller>
    );
  }

  return (
    <UserProfileTabScroller className={styles.scroller}>
      <WishlistHeader
        count={items.length}
        isOwn={isOwn}
        isPublic={settings?.visibility !== WishlistVisibility.Private}
        isForFriends={profile?.user.nsfw_allowed === false}
        onError={onError}
      />

      {isOwn ? (
        <OwnWishlistGrid items={items} owner={owner} onError={onError} />
      ) : (
        <WishlistGrid items={items} owner={owner} newItems={getNewWishlistItems(wishlist, seenAt)} />
      )}
    </UserProfileTabScroller>
  );
};
