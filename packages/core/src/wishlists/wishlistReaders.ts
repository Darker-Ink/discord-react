import { WishlistVisibility } from '@core/constants';
import type { Profile, Wishlist, WishlistItem } from '@core/types';

/** Null when they never made a wishlist, or don't show it. */
export const getWishlistId = (profile: Profile | null | undefined): string | null => {
  return Object.keys(profile?.wishlist_settings ?? {})[0] ?? null;
};

export const getWishlistSettings = (profile: Profile | null | undefined) => {
  const id = getWishlistId(profile);

  return id === null ? null : (profile?.wishlist_settings?.[id] ?? null);
};

const toTime = (date: string | null | undefined) => Date.parse(date ?? '') || 0;

/** When the user last looked at someone's wishlist, in milliseconds. 0 when they never did. */
export const getWishlistSeenAt = (profile: Profile | null | undefined) => {
  return toTime(profile?.profile_read_state?.sections.wishlist?.acked_at);
};

/** Whether something changed since the user last looked. The first look counts too. */
export const isWishlistUnseen = (profile: Profile | null | undefined) => {
  const seenAt = getWishlistSeenAt(profile);

  return (
    Boolean(profile?.profile_read_state) && (seenAt === 0 || toTime(getWishlistSettings(profile)?.updated_at) > seenAt)
  );
};

/** What was added since `seenAt`, from `getWishlistSeenAt`. Nothing is new to someone who never looked. */
export const getNewWishlistItems = (wishlist: Wishlist, seenAt: number): WishlistItem[] => {
  return seenAt === 0 ? [] : wishlist.wishlist_items.filter(({ added_at: addedAt }) => toTime(addedAt) > seenAt);
};

interface WishlistViewer {
  isFriend: boolean;

  /** Servers whose members can't message the user. A server in common doesn't count when it's one of these. */
  restrictedGuildIds: string[];
}

/** Whether the wishlist of someone else is on their profile: it's public, has something in it, and they aren't strangers. */
export const isWishlistShown = (
  profile: Profile | null | undefined,
  wishlist: Wishlist | null | undefined,
  { isFriend, restrictedGuildIds }: WishlistViewer,
) => {
  if (!wishlist?.wishlist_items.length || getWishlistSettings(profile)?.visibility !== WishlistVisibility.Public) {
    return false;
  }

  // Those who aren't adults only show it to friends.
  if (isFriend || profile?.user.nsfw_allowed === false) {
    return isFriend;
  }

  return profile?.mutual_guilds?.some(({ id }) => !restrictedGuildIds.includes(id)) ?? false;
};
